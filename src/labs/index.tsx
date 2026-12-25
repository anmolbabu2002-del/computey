import React from 'react';
import type { LabId } from '../content/dsl';
import { LabProps } from './core';
import * as M from './math';
import * as C from './classic';
import * as D from './deep';
import * as L from './lang';
import * as W from './worlds';

export const LABS: Record<LabId, React.ComponentType<LabProps>> = {
  numline: M.NumLine, plotpt: M.PlotPt, dial: M.Dial, venn: M.VennLab, gridfill: M.GridFill, tangent: M.Tangent, area: M.Area, contour: M.Contour, race: M.Race, vector: M.VectorLab, transform: M.Transform, eigen: M.Eigen, pca: M.PCA,
  bayesgrid: M.BayesGrid, normal: M.Normal, sampler: M.Sampler, mle: M.MLE, distmatch: M.DistMatch, corr: M.Corr,
  tapcell: C.TapCell, outlier: C.Outlier, paint: C.Paint, split: C.Split, fitline: C.FitLine, descent: C.Descent, boundary: C.Boundary, threshold: C.Threshold, knn: C.KNN, treesplit: C.TreeSplit, kmeans: C.KMeans, overfit: C.Overfit, shrink: C.Shrink, dbscan: C.DBScan, boost: C.Boost, smooth: C.Smooth,
  neuron: D.NeuronLab, backprop: D.BackpropLab, playnet: D.PlayNet, conv: D.ConvLab, kernelpick: D.KernelPick, iou: D.IoULab, nms: D.NMSLab, digit: D.DigitLab,
  cut: L.CutLab, bpe: L.BPELab, embed: L.EmbedLab, attend: L.AttendLab, softmax: L.SoftmaxLab, decode: L.DecodeLab, gates: L.GatesLab, quant: L.QuantLab, ngram: L.NgramLab,
  noise: W.NoiseLab, latent: W.LatentLab, gridworld: W.GridWorld, bandit: W.BanditLab, fair: W.FairLab, gp: W.GPLab, qlearn: W.QLab,
};
export function Lab({ id, ...p }: LabProps & { id: LabId }) { const X = LABS[id]; return <X {...p} />; }
