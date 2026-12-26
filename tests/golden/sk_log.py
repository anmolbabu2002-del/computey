# Compared with the real scikit-learn 1.10: the .txt file next to this one is its output.
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.datasets import load_iris, make_blobs, make_moons, make_circles
from sklearn.model_selection import train_test_split, cross_val_score, KFold, StratifiedKFold
from sklearn.metrics import *
X,y=load_iris(return_X_y=True)
a,b,c,d=train_test_split(X,y,test_size=0.2,random_state=42)
print(a.shape,b.shape,d)
m=LogisticRegression(max_iter=1000).fit(a,c)
print(m.score(b,d), np.round(m.coef_,1), m.predict(b)[:10])
print(np.round(m.predict_proba(b[:3]),2))
print(confusion_matrix(d,m.predict(b)))
print(classification_report(d,m.predict(b)))
print(np.round(cross_val_score(LogisticRegression(max_iter=1000),X,y,cv=5),4))
print([len(q[1]) for q in KFold(4).split(X)])
print(next(iter(KFold(3,shuffle=True,random_state=1).split(X[:9])))[1])
print(list(StratifiedKFold(3).split(X[:9],[0,1,0,1,1,0,2,2,2]))[0][1])
X,y=make_blobs(n_samples=30,centers=2,random_state=3)
print(np.round(X[:4],4),y[:12])
m=LogisticRegression(C=0.5).fit(X,y); print(np.round(m.coef_,2),np.round(m.intercept_,2),m.classes_)
X,y=make_moons(40,noise=0.2,random_state=0); print(np.round(X[:4],4),y[:12])
X,y=make_circles(40,noise=0.05,factor=0.5,random_state=0); print(np.round(X[:4],4),y[:12])
X,y=make_blobs(n_samples=[5][0]*2+1,centers=[[0,0],[5,5]],cluster_std=0.5,random_state=9); print(np.round(X[:4],4),y)
