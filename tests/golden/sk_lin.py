# Compared with the real scikit-learn 1.10: the .txt file next to this one is its output.
import numpy as np
from sklearn.linear_model import LinearRegression, Ridge, Lasso, ElasticNet
from sklearn.metrics import mean_squared_error, r2_score, mean_absolute_error, root_mean_squared_error
X=np.array([[1,2],[2,1],[3,5],[4,3],[5,8.]]);y=np.array([3,4,9,8,15])
for m in [LinearRegression(),Ridge(),Ridge(0.1),Ridge(alpha=2.5),Lasso(alpha=0.1),ElasticNet(alpha=0.3),LinearRegression(fit_intercept=False)]:
    m.fit(X,y); p=m.predict(X)
    print(m, np.round(m.coef_,2), round(float(m.intercept_),2), round(m.score(X,y),4), round(mean_squared_error(y,p),3), round(mean_absolute_error(y,p),4))
print(LinearRegression().fit([[1],[2],[3]],[2,4,6]).predict([[10]]))
print(round(r2_score([1,2,3],[1,2,2]),4))
