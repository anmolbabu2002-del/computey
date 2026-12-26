# Compared with the real scikit-learn 1.10: the .txt file next to this one is its output.
from sklearn.feature_extraction.text import CountVectorizer, TfidfVectorizer
import numpy as np
d=['The cat sat on the mat','The dog ate the cat food','Dogs and cats!']
v=CountVectorizer(); X=v.fit_transform(d); print(X.toarray(), v.get_feature_names_out(), X.shape, v.transform(['a cat cat zebra']).toarray())
v=CountVectorizer(ngram_range=(1,2),min_df=2); print(v.fit_transform(d).toarray(), v.get_feature_names_out())
v=TfidfVectorizer(); print(np.round(v.fit_transform(d).toarray(),3), np.round(v.idf_,3))
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import make_pipeline
m=make_pipeline(CountVectorizer(),MultinomialNB()).fit(['win cash now','cheap cash','lunch at noon','see you at lunch'],['spam','spam','ham','ham']); print(m.predict(['cash lunch cash','see you']), np.round(m.predict_proba(['cash']),3))
