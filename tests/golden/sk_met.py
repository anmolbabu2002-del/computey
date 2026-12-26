# Compared with the real scikit-learn 1.10: the .txt file next to this one is its output.
from sklearn.metrics import *
import numpy as np
y=[0,1,1,0,1,0,1,1]; p=[0,1,0,0,1,1,1,1]; s=[.1,.9,.4,.3,.8,.6,.7,.95]
print(accuracy_score(y,p),precision_score(y,p),recall_score(y,p),f1_score(y,p)); print(roc_auc_score(y,s),round(log_loss(y,s),5)); a,b,c=roc_curve(y,s); print(a[-1],b[-1])
print(np.round(auc(a,b),4)); a,b,c=precision_recall_curve(y,s); print(np.round(a,3),np.round(b,3),c)
print(classification_report(['a','b','c','a'],['a','b','b','a'],zero_division=0))
print(f1_score([0,1,2,2],[0,2,2,1],average='macro'), f1_score([0,1,2,2],[0,2,2,1],average=None), precision_score([0,1,2,2],[0,2,2,1],average='weighted'))
print(confusion_matrix(['x','y'],['y','y'],labels=['y','x']))
from sklearn.metrics import silhouette_score
print(round(silhouette_score([[0,0],[0,1],[5,5],[5,6],[9,9]],[0,0,1,1,2]),5))
