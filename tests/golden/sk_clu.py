# Compared with the real scikit-learn 1.10: the .txt file next to this one is its output.
import numpy as np
from sklearn.cluster import KMeans, DBSCAN
from sklearn.datasets import make_blobs, make_moons
from sklearn.ensemble import *
from sklearn.dummy import DummyClassifier
X,y=make_blobs(90,centers=3,cluster_std=0.6,random_state=1)
k=KMeans(3,n_init=10,random_state=0).fit(X); print(round(k.inertia_,3), np.round(sorted(k.cluster_centers_.tolist()),3), sorted(np.bincount(k.labels_).tolist()))
print(k.predict(X[:3])==k.labels_[:3])
d=DBSCAN(eps=0.8,min_samples=4).fit(X); print(sorted(set(d.labels_.tolist())), (d.labels_==-1).sum())
X,y=make_moons(200,noise=0.2,random_state=0)
g=GradientBoostingRegressor(n_estimators=20,max_depth=2,learning_rate=0.3).fit(X,y); print(np.round(g.predict(X[:4]),3), round(g.score(X,y),3), np.round(g.feature_importances_,2))
g=GradientBoostingClassifier(n_estimators=20,max_depth=2,learning_rate=0.3).fit(X,y); print(np.round(g.predict_proba(X[:3]),2), round(g.score(X,y),3))
f=RandomForestClassifier(n_estimators=50,oob_score=True,random_state=0).fit(X,y); print(f.score(X,y)==1.0, f.oob_score_>0.9, len(f.estimators_), f)
print(DummyClassifier().fit(X,y).score(X,y), DummyClassifier(strategy='most_frequent').fit([[1]]*3,[0,1,1]).predict([[5]]))
