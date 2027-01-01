---
published: true
title: "Explainable AI in Finance: Beyond Predictive Accuracy"
summary: "Explore how explainable artificial intelligence helps researchers and financial practitioners understand model predictions, assess financial risk, and improve the transparency of data-driven decisions."
title_id: "Explainable AI dalam Bidang Keuangan: Melampaui Akurasi Prediksi"
summary_id: "Memahami bagaimana explainable artificial intelligence membantu peneliti dan praktisi keuangan menginterpretasikan prediksi model, mengukur risiko keuangan, serta meningkatkan transparansi pengambilan keputusan berbasis data."
body_id: |
  Model machine learning dengan tingkat akurasi tinggi belum tentu menghasilkan keputusan keuangan yang dapat dipertanggungjawabkan. Ketika sebuah model memprediksi penurunan harga saham, peningkatan risiko kredit, atau perubahan volatilitas pasar, pertanyaan yang muncul bukan hanya apakah prediksi tersebut akurat, tetapi juga mengapa model menghasilkan prediksi tersebut.

  Pertanyaan ini menjadi dasar penting bagi perkembangan Explainable Artificial Intelligence (XAI) dalam bidang keuangan.

  ## Dari Prediksi Menuju Interpretasi

  Perkembangan machine learning telah memperluas kemampuan analisis data keuangan. Algoritma seperti Random Forest, XGBoost, LightGBM, dan Artificial Neural Networks mampu mempelajari hubungan nonlinier serta interaksi kompleks antarvariabel ekonomi dan keuangan.

  Namun, peningkatan kompleksitas model sering kali menyulitkan pengguna dalam memahami mekanisme yang mendasari prediksi. Permasalahan ini dikenal sebagai black-box problem.

  Explainable AI merupakan pendekatan yang membantu pengguna memahami bagaimana suatu model menghasilkan prediksi, variabel apa yang berkontribusi terhadap keputusan tersebut, serta bagaimana kontribusi variabel berubah dalam berbagai kondisi.

  Dalam bidang keuangan, interpretabilitas menjadi penting karena keputusan berbasis model dapat memiliki konsekuensi ekonomi, regulasi, dan kelembagaan.

  ## Metode Explainable AI

  Beberapa metode yang relevan dalam penelitian keuangan meliputi:

  ### 1. SHAP (SHapley Additive exPlanations)

  SHAP dikembangkan berdasarkan konsep Shapley value dalam teori permainan kooperatif. Metode ini mengalokasikan kontribusi setiap fitur terhadap perbedaan antara prediksi individual dan nilai dasar prediksi model.

  Dalam prediksi return saham, SHAP dapat digunakan untuk menginterpretasikan kontribusi variabel seperti:

  - Return historis.
  - Volatilitas pasar.
  - Volume perdagangan.
  - Moving average.
  - Relative Strength Index (RSI).
  - Nilai tukar.
  - Suku bunga.
  - Credit Default Swap (CDS).
  - Indeks Harga Saham Gabungan (IHSG).

  SHAP menyediakan interpretasi lokal untuk observasi individual dan dapat digunakan untuk menyusun interpretasi global melalui agregasi nilai atribusi.

  Referensi: [Lundberg and Lee (2017)](https://arxiv.org/abs/1705.07874).

  ### 2. LIME (Local Interpretable Model-Agnostic Explanations)

  LIME menjelaskan prediksi individual dengan membangun model sederhana yang mendekati perilaku model kompleks di sekitar observasi tertentu.

  Dalam analisis risiko kredit, LIME dapat membantu menjelaskan mengapa suatu perusahaan atau debitur memperoleh prediksi probabilitas gagal bayar yang tinggi.

  Keterbatasannya adalah bahwa penjelasan lokal dapat berubah akibat pemilihan sampel perturbasi dan konfigurasi model penjelas.

  Referensi: [Ribeiro, Singh, and Guestrin (2016)](https://doi.org/10.1145/2939672.2939778).

  ### 3. Partial Dependence Plot (PDP)

  PDP digunakan untuk menggambarkan perubahan rata-rata prediksi model ketika nilai suatu fitur diubah.

  Dalam penelitian keuangan, metode ini dapat membantu mengidentifikasi hubungan nonlinier antara suku bunga, volatilitas, risiko negara, dan prediksi return saham.

  Interpretasi PDP perlu dilakukan secara hati-hati ketika terdapat korelasi yang kuat antarvariabel.

  ### 4. Accumulated Local Effects (ALE)

  ALE mengestimasi pengaruh fitur terhadap prediksi melalui perubahan lokal yang diakumulasikan sepanjang distribusi fitur.

  Dibandingkan PDP, ALE dapat mengurangi masalah ekstrapolasi pada kombinasi fitur yang jarang ditemukan dalam data aktual.

  Karakteristik tersebut relevan dalam penelitian keuangan karena indikator teknikal dan variabel makroekonomi sering memiliki korelasi yang tinggi.

  Referensi: [Apley and Zhu (2020)](https://doi.org/10.1111/rssb.12377).

  ## Penerapan Explainable AI dalam Bidang Keuangan

  ### Prediksi Return dan Harga Saham

  XAI memungkinkan peneliti mengidentifikasi indikator yang berkontribusi terhadap prediksi arah return maupun perubahan harga saham.

  Analisis SHAP juga dapat digunakan untuk mengkaji apakah model lebih bergantung pada informasi historis, indikator teknikal, atau kondisi pasar secara agregat.

  Salah satu penerapannya adalah penelitian mengenai prediksi arah return saham bank BUMN di Indonesia menggunakan XGBoost, atribusi SHAP, dan analisis sensitivitas terhadap IHSG.

  [Explainable XGBoost for Stock Return Direction Prediction in Indonesian State-Owned Banks: SHAP Attribution and JKSE Market Sensitivity](https://doi.org/10.1109/ICIC71916.2026.11799048).

  ### Pengukuran Risiko Sistemik

  Dalam analisis risiko sistemik, XAI dapat membantu menginterpretasikan kontribusi volatilitas, korelasi antarbank, keterhubungan pasar, dan indikator makroekonomi terhadap prediksi tekanan sistem keuangan.

  Pendekatan ini dapat dikombinasikan dengan analisis jaringan keuangan, connectedness, dan model ekonometrika untuk memahami dinamika risiko.

  Namun, kontribusi prediktif suatu variabel tidak secara langsung membuktikan mekanisme transmisi risiko.

  ### Manajemen Risiko Kredit

  Model machine learning dapat digunakan untuk mengestimasi probabilitas gagal bayar berdasarkan karakteristik keuangan debitur.

  Explainable AI membantu mengidentifikasi kontribusi rasio utang, likuiditas, profitabilitas, arus kas, dan riwayat pembayaran terhadap prediksi risiko kredit.

  Interpretasi tersebut dapat mendukung proses validasi model, audit, dan evaluasi konsistensi keputusan kredit.

  ### Prediksi Harga Komoditas

  Pasar emas, minyak, dan komoditas lainnya dipengaruhi oleh interaksi berbagai faktor ekonomi dan keuangan.

  XAI dapat membantu menginterpretasikan kontribusi indikator teknikal, volatilitas, nilai tukar, dan kondisi makroekonomi terhadap prediksi harga komoditas.

  Pendekatan ini juga memungkinkan evaluasi perubahan relevansi fitur dalam berbagai rezim pasar.

  ### Deteksi Fraud dan Anomali Keuangan

  Dalam sistem deteksi fraud, XAI dapat membantu menjelaskan karakteristik transaksi yang menyebabkan suatu observasi diklasifikasikan sebagai anomali.

  Penjelasan tersebut dapat mendukung proses investigasi dan mengurangi ketergantungan pada skor risiko yang sulit dipahami.

  ## Kerangka Evaluasi Model Keuangan

  Penelitian machine learning dalam bidang keuangan sebaiknya tidak hanya mengevaluasi akurasi prediksi.

  Kerangka evaluasi yang lebih komprehensif mencakup:

  | Dimensi | Metode Evaluasi |
  |---|---|
  | Kinerja prediksi | Accuracy, F1-score, AUC, RMSE, MAE |
  | Interpretabilitas global | SHAP Beeswarm, Mean Absolute SHAP |
  | Interpretabilitas lokal | SHAP Waterfall, LIME |
  | Hubungan nonlinier | SHAP Dependence, PDP, ALE |
  | Stabilitas model | Rolling-window evaluation |
  | Ketahanan model | Robustness dan ablation studies |
  | Ketidakpastian prediksi | Conformal prediction |
  | Validasi temporal | Walk-forward validation |
  | Relevansi ekonomi | Economic value dan transaction costs |

  Evaluasi tersebut membantu membedakan model yang sekadar memiliki kinerja statistik tinggi dari model yang memiliki interpretasi stabil dan relevansi ekonomi.

  ## Bukti dan Landasan Ilmiah

  Lundberg dan Lee (2017) memperkenalkan kerangka SHAP untuk menjelaskan prediksi individual melalui atribusi fitur.

  Ribeiro et al. (2016) mengembangkan LIME untuk menghasilkan penjelasan lokal terhadap prediksi model kompleks.

  Apley dan Zhu (2020) memperkenalkan ALE sebagai pendekatan visualisasi efek fitur yang mengurangi masalah ekstrapolasi akibat korelasi antarvariabel.

  Rudin (2019) menekankan bahwa pada keputusan berisiko tinggi, penggunaan model yang secara intrinsik dapat diinterpretasikan perlu dipertimbangkan sebelum mengandalkan penjelasan post-hoc terhadap model black-box.

  Dalam konteks keuangan, literatur tersebut memberikan dasar metodologis untuk mengembangkan sistem prediksi yang mempertimbangkan akurasi, interpretabilitas, stabilitas, dan akuntabilitas.

  ## Keterbatasan Explainable AI

  Meskipun menawarkan manfaat yang signifikan, XAI memiliki sejumlah keterbatasan.

  Pertama, kontribusi fitur terhadap prediksi tidak menunjukkan hubungan kausal. Nilai SHAP yang tinggi tidak membuktikan bahwa perubahan suatu variabel menyebabkan perubahan harga saham.

  Kedua, korelasi antarvariabel dapat memengaruhi distribusi atribusi fitur.

  Ketiga, interpretasi model dapat berubah akibat perubahan rezim pasar, distribusi data, dan kondisi ekonomi.

  Keempat, penjelasan yang terlihat meyakinkan tidak menjamin bahwa model terbebas dari data leakage, overfitting, atau kesalahan spesifikasi.

  Oleh karena itu, penggunaan XAI perlu disertai validasi temporal, pengujian robustness, evaluasi out-of-sample, serta pemeriksaan konsistensi dengan teori keuangan.

  ## Implikasi bagi Penelitian Keuangan

  Explainable AI membuka peluang untuk mengintegrasikan machine learning dengan teori keuangan dan ekonometrika.

  Model prediktif dapat digunakan untuk mengidentifikasi pola kompleks, sedangkan metode interpretabilitas membantu mengevaluasi bagaimana pola tersebut digunakan oleh model.

  Penelitian mendatang dapat diarahkan pada:

  - Explainable machine learning untuk risiko sistemik.
  - Interpretasi dinamika spillover antarbank.
  - Explainable AI dalam prediksi volatilitas pasar.
  - Analisis stabilitas SHAP pada berbagai rezim pasar.
  - Integrasi XAI dengan model GARCH dan VAR.
  - Explainable deep learning untuk financial time series.
  - Integrasi XAI dengan conformal prediction.
  - Analisis hubungan antara interpretabilitas dan nilai ekonomi.
  - Pengembangan model keuangan yang dapat diaudit.
  - Integrasi interpretabilitas dengan analisis kausal.

  ## Kesimpulan

  Masa depan kecerdasan buatan dalam bidang keuangan tidak hanya ditentukan oleh kemampuan menghasilkan prediksi yang akurat, tetapi juga oleh kemampuan memberikan penjelasan yang dapat dievaluasi secara ilmiah.

  Explainable AI menyediakan perangkat analitis untuk memahami perilaku model dan meningkatkan transparansi pengambilan keputusan berbasis data.

  Namun, interpretabilitas bukan pengganti validasi statistik, teori ekonomi, maupun identifikasi kausal. Ketiganya perlu ditempatkan sebagai komponen yang saling melengkapi dalam pengembangan model keuangan.

  ## Referensi

  1. Lundberg, S. M., and Lee, S. I. (2017). A Unified Approach to Interpreting Model Predictions. Advances in Neural Information Processing Systems, 30. [Article](https://arxiv.org/abs/1705.07874).
  2. Ribeiro, M. T., Singh, S., and Guestrin, C. (2016). Why Should I Trust You? Explaining the Predictions of Any Classifier. Proceedings of the 22nd ACM SIGKDD International Conference on Knowledge Discovery and Data Mining, 1135–1144. [DOI](https://doi.org/10.1145/2939672.2939778).
  3. Apley, D. W., and Zhu, J. (2020). Visualizing the Effects of Predictor Variables in Black Box Supervised Learning Models. Journal of the Royal Statistical Society: Series B, 82(4), 1059–1086. [DOI](https://doi.org/10.1111/rssb.12377).
  4. Rudin, C. (2019). Stop Explaining Black Box Machine Learning Models for High Stakes Decisions and Use Interpretable Models Instead. Nature Machine Intelligence, 1, 206–215. [DOI](https://doi.org/10.1038/s42256-019-0048-x).

image:
alt: "Explainable artificial intelligence for financial market analysis and risk prediction"
category: "Research"
category_id: "Penelitian"
author: "Nono Heryana"
tags:
  - Explainable AI
  - Artificial Intelligence
  - Machine Learning
  - Computational Finance
  - Financial Econometrics
  - SHAP
  - XGBoost
  - Financial Risk
  - Systemic Risk
  - Financial Forecasting
math: false
publications:
  - "11799048"
  - "11798868"
  - "11706673"
  - "11706674"
  - "10956669"
  - gold2026
  - MNJE2027v23n1a4
---

A machine learning model with high predictive accuracy does not necessarily produce accountable financial decisions. When a model predicts declining stock prices, increasing credit risk, or changing market volatility, the relevant question is not merely whether the prediction is accurate, but why the model produces that prediction.

This question lies at the center of Explainable Artificial Intelligence (XAI) in finance.

## From Prediction to Interpretation

Machine learning has expanded the analytical capabilities of financial research. Algorithms such as Random Forest, XGBoost, LightGBM, and Artificial Neural Networks can capture nonlinear relationships and complex interactions among economic and financial variables.

However, increasing model complexity often makes it difficult to understand the mechanisms underlying individual predictions. This limitation is commonly described as the black-box problem.

Explainable AI encompasses methods designed to help users understand model behavior, identify the variables contributing to predictions, and examine how these contributions change across different conditions.

In finance, interpretability is particularly important because model-based decisions may have economic, regulatory, and institutional consequences.

## Explainable AI Methods

### 1. SHAP (SHapley Additive exPlanations)

SHAP draws on Shapley values from cooperative game theory to allocate feature contributions to the difference between an individual prediction and a baseline model output.

In stock return prediction, SHAP can be used to examine the contributions of variables such as:

- Historical returns.
- Market volatility.
- Trading volume.
- Moving averages.
- Relative Strength Index (RSI).
- Exchange rates.
- Interest rates.
- Credit Default Swaps (CDS).
- Jakarta Composite Index (JKSE).

SHAP provides local explanations for individual observations and supports global interpretation through aggregated feature attributions.

Reference: [Lundberg and Lee (2017)](https://arxiv.org/abs/1705.07874).

### 2. LIME (Local Interpretable Model-Agnostic Explanations)

LIME explains individual predictions by constructing a simplified model that approximates the behavior of a complex model around a particular observation.

In credit risk analysis, LIME can help explain why a borrower or company receives a high predicted probability of default.

However, local explanations may be sensitive to perturbation sampling and the configuration of the explanatory model.

Reference: [Ribeiro, Singh, and Guestrin (2016)](https://doi.org/10.1145/2939672.2939778).

### 3. Partial Dependence Plot (PDP)

Partial Dependence Plots illustrate changes in average model predictions when the value of a selected feature is varied.

In financial research, PDP can help identify nonlinear relationships between interest rates, volatility, sovereign risk, and predicted stock returns.

Interpretation requires caution when explanatory variables are strongly correlated.

### 4. Accumulated Local Effects (ALE)

ALE estimates feature effects by accumulating local changes in model predictions across the distribution of a feature.

Compared with PDP, ALE can reduce extrapolation problems arising from combinations of explanatory variables that are rarely observed in the actual data.

This characteristic is particularly relevant in financial research, where technical indicators and macroeconomic variables frequently exhibit substantial correlations.

Reference: [Apley and Zhu (2020)](https://doi.org/10.1111/rssb.12377).

## Applications of Explainable AI in Finance

### Stock Return and Price Prediction

Explainable AI enables researchers to examine the indicators contributing to predictions of stock return direction and price movements.

SHAP attribution can also help determine whether a predictive model relies more heavily on historical information, technical indicators, or aggregate market conditions.

One application is the investigation of stock return direction prediction in Indonesian state-owned banks using XGBoost, SHAP attribution, and JKSE market sensitivity analysis.

[Explainable XGBoost for Stock Return Direction Prediction in Indonesian State-Owned Banks: SHAP Attribution and JKSE Market Sensitivity](https://doi.org/10.1109/ICIC71916.2026.11799048).

### Systemic Risk Measurement

In systemic risk analysis, XAI can help interpret the contributions of volatility, interbank correlations, market interconnectedness, and macroeconomic indicators to predicted financial distress.

These methods can complement financial network analysis, connectedness measures, and econometric models.

Nevertheless, predictive feature contributions do not independently establish the mechanisms through which financial risks propagate.

### Credit Risk Management

Machine learning models can estimate default probabilities using borrower-specific financial characteristics.

Explainable AI helps identify how leverage, liquidity, profitability, cash flows, and repayment history contribute to credit risk predictions.

Such explanations can support model validation, auditing, and assessments of decision consistency.

### Commodity Price Forecasting

Gold, oil, and other commodity markets are influenced by interactions among economic and financial factors.

Explainable AI can help interpret the contributions of technical indicators, volatility, exchange rates, and macroeconomic conditions to commodity price forecasts.

It also provides a framework for examining changes in feature relevance across market regimes.

### Fraud Detection and Financial Anomalies

In fraud detection systems, XAI can help explain the transaction characteristics associated with anomaly classifications.

These explanations can support financial investigations and reduce reliance on risk scores that are difficult to interpret.

## A Framework for Financial Model Evaluation

Machine learning research in finance should extend beyond conventional predictive performance metrics.

A more comprehensive evaluation framework includes:

| Dimension | Evaluation Method |
|---|---|
| Predictive performance | Accuracy, F1-score, AUC, RMSE, MAE |
| Global interpretability | SHAP Beeswarm, Mean Absolute SHAP |
| Local interpretability | SHAP Waterfall, LIME |
| Nonlinear relationships | SHAP Dependence, PDP, ALE |
| Model stability | Rolling-window evaluation |
| Model robustness | Robustness and ablation studies |
| Predictive uncertainty | Conformal prediction |
| Temporal validation | Walk-forward validation |
| Economic relevance | Economic value and transaction costs |

This framework helps distinguish models that achieve high statistical performance from those that also demonstrate stable interpretations and economic relevance.

## Evidence and Scientific Foundations

Lundberg and Lee (2017) introduced SHAP as a unified framework for explaining individual predictions through feature attribution.

Ribeiro et al. (2016) developed LIME to provide local explanations of complex model predictions.

Apley and Zhu (2020) introduced ALE as a method for visualizing feature effects while reducing extrapolation problems associated with correlated predictors.

Rudin (2019) argued that inherently interpretable models should be considered in high-stakes decision-making before relying on post-hoc explanations of black-box models.

Within financial research, these contributions provide methodological foundations for predictive systems that consider accuracy, interpretability, stability, and accountability.

## Limitations of Explainable AI

Despite its potential benefits, XAI has several important limitations.

First, feature attribution does not establish causality. A high SHAP value does not demonstrate that changes in a variable cause changes in stock prices.

Second, correlations among explanatory variables can influence the allocation of feature contributions.

Third, model explanations may change across market regimes, data distributions, and economic conditions.

Fourth, plausible explanations do not guarantee that a model is free from data leakage, overfitting, or specification errors.

Consequently, XAI should be accompanied by temporal validation, robustness testing, out-of-sample evaluation, and assessments of consistency with financial theory.

## Implications for Financial Research

Explainable AI provides opportunities to integrate machine learning with financial theory and econometrics.

Predictive models can identify complex patterns, while interpretability methods help researchers evaluate how these patterns are incorporated into model predictions.

Potential research directions include:

- Explainable machine learning for systemic risk.
- Interpretable analysis of interbank risk spillovers.
- Explainable AI for market volatility forecasting.
- SHAP stability across financial market regimes.
- Integration of XAI with GARCH and VAR models.
- Explainable deep learning for financial time series.
- Integration of XAI with conformal prediction.
- Relationships between interpretability and economic value.
- Development of auditable financial models.
- Integration of interpretability with causal analysis.

## Conclusion

The future of artificial intelligence in finance depends not only on predictive accuracy but also on the ability to provide explanations that can be evaluated scientifically.

Explainable AI offers analytical methods for understanding model behavior and improving the transparency of data-driven financial decisions.

However, interpretability is not a substitute for statistical validation, economic theory, or causal identification. These elements should complement one another in the development of reliable financial models.

## References

1. Lundberg, S. M., and Lee, S. I. (2017). A Unified Approach to Interpreting Model Predictions. *Advances in Neural Information Processing Systems*, 30. [Article](https://arxiv.org/abs/1705.07874).

2. Ribeiro, M. T., Singh, S., and Guestrin, C. (2016). Why Should I Trust You? Explaining the Predictions of Any Classifier. *Proceedings of the 22nd ACM SIGKDD International Conference on Knowledge Discovery and Data Mining*, 1135–1144. [DOI](https://doi.org/10.1145/2939672.2939778).

3. Apley, D. W., and Zhu, J. (2020). Visualizing the Effects of Predictor Variables in Black Box Supervised Learning Models. *Journal of the Royal Statistical Society: Series B*, 82(4), 1059–1086. [DOI](https://doi.org/10.1111/rssb.12377).

4. Rudin, C. (2019). Stop Explaining Black Box Machine Learning Models for High Stakes Decisions and Use Interpretable Models Instead. *Nature Machine Intelligence*, 1, 206–215. [DOI](https://doi.org/10.1038/s42256-019-0048-x).