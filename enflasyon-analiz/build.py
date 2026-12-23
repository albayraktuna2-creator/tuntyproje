"""Veriyi okur, modelleri geriye dönük sınar ve data.js üretir."""
import json
import numpy as np, pandas as pd
from sklearn.linear_model import Ridge
from sklearn.ensemble import RandomForestRegressor

df = pd.read_excel("data/Enflasyon_verileri1.xlsx")
df["Tarih"] = df["Tarih"].astype(str).str[:7]
df = df.merge(pd.read_csv("data/aylik_tufe.csv"), left_on="Tarih", right_on="tarih")
# Excel'de formül sonucu boş okunabilen iki ay (TCMB değerleri)
for t, v in {"2026-10": 29.77, "2026-11": 30.08}.items():
    df.loc[df.Tarih == t, "tüfe"] = df.loc[df.Tarih == t, "tüfe"].fillna(v)

monthly = df.aylik.tolist()
months = [int(t[5:]) for t in df.Tarih]

def features(s, i, month):
    return [s[i-1], s[i-2], s[i-3], s[i-12], np.mean(s[i-6:i])] + [int(month == k) for k in range(1, 13)]

def fit_predict(make, s, month):
    n = len(s)
    X = [features(s, i, (months[0] - 1 + i) % 12 + 1) for i in range(12, n)]
    return float(make().fit(X, s[12:n]).predict([features(s, n, month)])[0])

models = {
    "Ridge regresyon": lambda s, m: fit_predict(lambda: Ridge(alpha=10), s, m),
    "Rastgele orman": lambda s, m: fit_predict(lambda: RandomForestRegressor(200, min_samples_leaf=3, random_state=42), s, m),
    "Basit ölçüt (son 6 ay ort.)": lambda s, m: float(np.mean(s[-6:])),
}
# Son 24 ay: her ay yalnızca geçmiş veriyle tahmin edilir
start = len(monthly) - 24
scores = {}
for name, f in models.items():
    err = [f(monthly[:i], months[i]) - monthly[i] for i in range(start, len(monthly))]
    scores[name] = {"mae": round(float(np.mean(np.abs(err))), 2), "rmse": round(float(np.sqrt(np.mean(np.square(err)))), 2)}
best = min(scores, key=lambda k: scores[k]["mae"])

s, y, m = monthly[:], *map(int, df.Tarih.iloc[-1].split("-"))
forecast = []
for _ in range(12):
    y, m = (y + 1, 1) if m == 12 else (y, m + 1)
    p = models[best](s, m)
    s.append(p)
    annual = (np.prod([1 + x / 100 for x in s[-12:]]) - 1) * 100
    forecast.append({"t": f"{y}-{m:02d}", "aylik": round(p, 2), "yillik": round(float(annual), 2)})

cols = {"Tarih": "t", "tüfe": "yillik", "aylik": "aylik", "USD Dolar": "usd", "Euro": "eur", "Asgari Ücret": "ucret", "BİST 100 Endeks": "bist"}
rows = json.loads(df[list(cols)].rename(columns=cols).to_json(orient="records"))
with open("data.js", "w", encoding="utf-8") as f:
    f.write("const DATA=" + json.dumps({"rows": rows, "forecast": forecast, "scores": scores, "best": best}, ensure_ascii=False) + ";")
print(best, scores, forecast[0], forecast[-1], sum(r["yillik"] is None for r in rows))

# Tek dosyalık site: CSS, veri ve kod index.html içine gömülür
read = lambda p: open(p, encoding="utf-8").read()
html = read("template.html").replace("/*CSS*/", read("style.css")).replace("/*JS*/", read("data.js") + "\n" + read("app.js"))
open("index.html", "w", encoding="utf-8").write(html)
