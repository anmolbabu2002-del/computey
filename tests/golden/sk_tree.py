# Compared with the real scikit-learn 1.10: the .txt file next to this one is its output.
import numpy as np
from sklearn.tree import DecisionTreeClassifier, DecisionTreeRegressor, export_text
from sklearn.datasets import load_iris, make_moons
X,y=load_iris(return_X_y=True); n=load_iris().feature_names
X=X[:,2:];
for k in [dict(max_depth=2),dict(max_depth=3,criterion='entropy'),dict(min_samples_leaf=10)]:
    t=DecisionTreeClassifier(random_state=0,**k).fit(X,y); print(t.get_depth(),t.get_n_leaves(),round(t.score(X,y),4)); 
t=DecisionTreeClassifier(max_depth=1,random_state=0).fit(X[50:],y[50:]); print(export_text(t,feature_names=n[2:]))
print(np.round(t.predict_proba(X[50:53]),3), t.tree_.node_count, np.round(t.tree_.impurity,3), np.round(t.feature_importances_,3))
x=np.arange(12.).reshape(-1,1); z=np.array([1,2,1,2,8,9,8,9,4,4,5,4.])
r=DecisionTreeRegressor(max_depth=2).fit(x,z); print(np.round(r.predict(x),3), round(r.score(x,z),4)); print(export_text(r))
