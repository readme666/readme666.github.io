---
title: Why freenote keeps predicted ink out of the file
date: 2026-12-26
description: What happens at the tip of a stroke when the pen suddenly changes direction?
tags: [handwriting]
toc: false
---

Imagine drawing the letter V. Just before the turn, a predictor has good reason to expect the pen to continue down and to the right. A few milliseconds later, the pen moves up instead. If every predicted point were saved, the bottom of the V could grow a small spur.

[freenote](/projects/freenote/) keeps the recorded stroke and the prediction separate. The stroke handler processes incoming pen samples. Google Ink Stroke Modeler uses recent motion to estimate the next stretch of the line. A separate overlay draws that stretch with lower opacity.

When the next sample arrives, the overlay can change without undoing an edit to the document. At pen-up, the preview disappears. Saving and reopening the note shows only the recorded stroke.

This separation also makes the preview optional. Opening an existing file in Xournal++ requires no knowledge of the predictor.

[Source code on GitHub](https://github.com/readme666/freenote)
