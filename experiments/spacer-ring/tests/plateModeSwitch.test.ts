import test from 'node:test';
import assert from 'node:assert/strict';
import { canReviewPlate, guidanceSteps } from '../src/plateGuidance.ts';
import type { GuidanceAnswers } from '../src/plateGuidance.ts';
import { classifyPlateReview } from '../src/plateContact.ts';
import { createPlateArtifact } from '../src/plateGeometry.ts';

const screenshotDimensions = {
  outerDiameterMm: 200, innerDiameterMm: 160, thicknessMm: 6,
  speaker: { count: 6, pitchDiameterMm: 180, holeDiameterMm: 4, rotationDeg: 0 },
  vehicle: { count: 3, pitchDiameterMm: 180, holeDiameterMm: 5, rotationDeg: 45 },
};

test('switching to the full form permits review without claiming guided answers are confirmed', () => {
  const partial: GuidanceAnswers = { outerDiameterMm: 'confirmed', speakerPitch: 'help' };
  assert.equal(canReviewPlate('guided', partial), false);
  assert.equal(canReviewPlate('full', partial), true);
  assert.notEqual(classifyPlateReview({ answers: partial, edited: [] }), 'confirmed');
  const artifact = createPlateArtifact(screenshotDimensions);
  assert.equal(artifact.report.holeCount, 9);
  assert.equal(artifact.report.boundaryEdges, 0);
  assert.ok(artifact.bytes.length > 84);
  assert.equal(partial.speakerPitch, 'help');
});

test('guided review still requires all confirmations and full entry still validates geometry', () => {
  const confirmed = Object.fromEntries(guidanceSteps.map(step => [step.key, 'confirmed'])) as GuidanceAnswers;
  assert.equal(canReviewPlate('guided', confirmed), true);
  assert.equal(canReviewPlate('guided', {}), false);
  assert.equal(canReviewPlate('full', {}), true);
  assert.throws(() => createPlateArtifact({ ...screenshotDimensions, innerDiameterMm: 190 }), /opening/i);
});
