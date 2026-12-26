# Compared with the real scikit-learn 1.10: the .txt file next to this one is its output.
import numpy as np, pandas as pd
from sklearn.preprocessing import *
from sklearn.impute import SimpleImputer
from sklearn.decomposition import PCA
from sklearn.pipeline import make_pipeline, Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import LogisticRegression, LinearRegression
from sklearn.datasets import load_iris
from sklearn.model_selection import GridSearchCV, cross_val_score
X,y=load_iris(return_X_y=True)
s=StandardScaler().fit(X); print(np.round(s.mean_,3),np.round(s.scale_,3)); print(np.round(s.transform(X[:2]),3)); print(np.round(s.inverse_transform(s.transform(X[:2])),3))
print(MinMaxScaler().fit_transform([[1.,10],[2,20],[3,40]]))
e=LabelEncoder(); print(e.fit_transform(['b','a','c','a']), e.classes_, e.inverse_transform([0,2]))
o=OneHotEncoder(sparse_output=False); print(o.fit_transform([['red'],['blue'],['red']]), o.get_feature_names_out())
print(OneHotEncoder().fit_transform([['red'],['blue'],['red']]).toarray())
p=PolynomialFeatures(2); print(p.fit_transform([[2,3],[1,4]]), p.get_feature_names_out())
print(PolynomialFeatures(3,include_bias=False).fit_transform([[2]]))
print(SimpleImputer().fit_transform([[1,np.nan],[3,4],[np.nan,8]]))
print(SimpleImputer(strategy='median').fit_transform([[1.,2],[np.nan,4],[7,np.nan],[9,8]]))
p=PCA(n_components=2).fit(X); print(np.round(p.explained_variance_ratio_,4),np.round(p.components_,3)); print(np.round(p.transform(X[:2]),3)); print(np.round(p.inverse_transform(p.transform(X[:1])),3))
print(PCA(0.95).fit(X).n_components_, np.round(PCA().fit(X).explained_variance_,3))
m=make_pipeline(StandardScaler(),LogisticRegression()); m.fit(X,y); print(round(m.score(X,y),4), list(m.named_steps)); print(np.round(cross_val_score(m,X,y,cv=5),3))
g=GridSearchCV(Pipeline([('sc',StandardScaler()),('lr',LogisticRegression())]),{'lr__C':[0.01,0.1,1]},cv=5).fit(X,y); print(g.best_params_,round(g.best_score_,4),np.round(g.cv_results_['mean_test_score'],3))
df=pd.DataFrame({'city':['a','b','a','c'],'size':[1.,2,3,4],'y':[1,2,3,5]})
c=ColumnTransformer([('num',StandardScaler(),['size']),('cat',OneHotEncoder(sparse_output=False),['city'])]); print(np.round(c.fit_transform(df),3))
print(np.round(LinearRegression().fit(df[['size']],df['y']).coef_,3))
