---
title: freenote
description: A fork of Xournal++ with predictive ink and adaptive smoothing for handwriting on Linux.
github: readme666/freenote
importance: 1
---

## Handwriting on Linux

The 1€ filter adjusts smoothing to the speed of the pen. Slow, precise movements get more stabilization, while quick strokes get less. Pen pressure is filtered separately.

## A preview that stays out of the file

Google Ink Stroke Modeler estimates where the pen is heading. A translucent line shows that estimate until the next samples arrive. The preview is drawn in a separate layer and never enters the saved `.xopp` document. The file still opens in Xournal++.

## Working with a larger page

An optional infinite canvas grows to the right and down as you write. You can also insert multiple images at once and undo the insertion in a single step.
