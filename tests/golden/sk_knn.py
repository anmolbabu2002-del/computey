# Compared with the real scikit-learn 1.10: the .txt file next to this one is its output.
import numpy as np
from sklearn.neighbors import KNeighborsClassifier, KNeighborsRegressor
from sklearn.naive_bayes import GaussianNB, MultinomialNB
from sklearn.datasets import load_iris
X,y=load_iris(return_X_y=True)
for m in [KNeighborsClassifier(),KNeighborsClassifier(3),KNeighborsClassifier(n_neighbors=7,weights='distance'),GaussianNB(),MultinomialNB()]:
    m.fit(X[::2],y[::2]); print(m, round(m.score(X[1::2],y[1::2]),4), np.round(m.predict_proba(X[101:104]),3))
r=KNeighborsRegressor(2).fit([[0],[1],[2],[3]],[0,0,1,1]); print(r.predict([[1.6],[2.9]]))
r=KNeighborsRegressor(2,weights='distance').fit([[0],[1],[2],[3]],[0,0,1,1]); print(np.round(r.predict([[1.6],[2.9]]),3))
m=KNeighborsClassifier(1).fit([[0,0],[1,1]],['cat','dog']); print(m.predict([[.9,.8]]), m.classes_)
print(m.kneighbors([[0,1]]))
