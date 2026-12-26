# Compared with the real scikit-learn 1.10: the .txt file next to this one is its output.
from sklearn.linear_model import *
from sklearn.neighbors import KNeighborsClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import *
import numpy as np
def t(f):
    try: print('ok', f())
    except Exception as e: print(type(e).__name__, str(e).split(chr(10))[0])
t(lambda: LinearRegression().fit([1,2],[1,2])); t(lambda: LinearRegression().fit([[1],[2]],[1,2,3])); t(lambda: LinearRegression().predict([[1]])); t(lambda: LogisticRegression().fit([[1.],[np.nan]],[0,1]))
t(lambda: KNeighborsClassifier(5).fit([[1],[2]],[0,1]).predict([[1]])); t(lambda: LinearRegression().fit([[1,2],[3,5]],[1,2]).predict([[1]])); t(lambda: LabelEncoder().fit(['a']).transform(['b'])); t(lambda: train_test_split([1,2,3],[1,2])); t(lambda: LogisticRegression().fit([[1],[2]],[1,1])); t(lambda: LinearRegression(3))
