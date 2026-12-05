import * as THREE from 'three';

export function createCourtyardCutaway() {
  const objects = [];
  const zeroScale = new THREE.Matrix4().makeScale(0, 0, 0);
  const sight = new THREE.Ray();
  const hit = new THREE.Vector3();
  let active = false;

  function add(mesh, instances) {
    mesh.geometry.computeBoundingBox();
    objects.push({
      mesh,
      parts: instances.map(([matrix]) => ({
        matrix, bounds: mesh.geometry.boundingBox.clone().applyMatrix4(matrix), hidden: false,
      })),
    });
  }

  function update(eye, subject) {
    if (!eye && !active) return;
    active = Boolean(eye);
    const distance = active ? eye.distanceToSquared(subject) : 0;
    if (distance > 0) {
      sight.origin.copy(eye);
      sight.direction.subVectors(subject, eye).normalize();
    }
    for (const { mesh, parts } of objects) {
      let changed = false;
      parts.forEach((part, index) => {
        // The instance's original transform stays available for sight checks and restoration.
        const hidden = distance > 0 && (part.bounds.containsPoint(eye)
          || (sight.intersectBox(part.bounds, hit) !== null && eye.distanceToSquared(hit) < distance));
        if (hidden === part.hidden) return;
        part.hidden = hidden;
        mesh.setMatrixAt(index, hidden ? zeroScale : part.matrix);
        changed = true;
      });
      if (changed) mesh.instanceMatrix.needsUpdate = true;
    }
  }

  return { add, update };
}
