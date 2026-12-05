import * as THREE from 'three';

export function createWitchWaterMaterial(scene, puddle = false) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      refuges: { value: Array.from({ length: 3 }, () => new THREE.Vector2()) },
      time: { value: 0 },
      rain: { value: 1 },
      shock: { value: -1 },
      impact: { value: new THREE.Vector2() },
      reduced: { value: false },
      puddle: { value: puddle },
      fogColor: { value: scene.fog?.color ?? new THREE.Color('#505b65') },
      fogDensity: { value: scene.fog?.density ?? 0 },
    },
    vertexShader: `
      varying vec3 surface;
      varying vec2 puddleCoord;
      varying float viewDepth;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vec4 view = viewMatrix * world;
        surface = world.xyz;
        puddleCoord = position.xy;
        viewDepth = -view.z;
        gl_Position = projectionMatrix * view;
      }
    `,
    fragmentShader: `
      uniform vec2 refuges[3], impact;
      uniform float time, rain, shock, fogDensity;
      uniform bool reduced, puddle;
      uniform vec3 fogColor;
      varying vec3 surface;
      varying vec2 puddleCoord;
      varying float viewDepth;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      vec2 dropRipples(vec2 p, float speed, float offset) {
        vec2 cell = floor(p);
        vec2 seed = vec2(hash(cell + offset), hash(cell + offset + 19.3));
        float age = fract(time * speed + seed.y);
        vec2 fromDrop = fract(p) - (.29 + .42 * seed);
        float distanceToDrop = length(fromDrop);
        float ring = distanceToDrop - age * .48;
        float crest = exp(-abs(ring) * 24.0) * cos(ring * 37.0);
        return fromDrop / max(.03, distanceToDrop) * crest * (1.0 - age)
          * (1.0 - smoothstep(.39, .49, distanceToDrop));
      }

      void main() {
        vec2 p = surface.xz;
        float edge = 1.0;
        if (puddle) {
          float outline = length(puddleCoord) + .05 * sin(puddleCoord.x * 17.0 + puddleCoord.y * 9.0)
            + .038 * sin(puddleCoord.y * 21.0 - puddleCoord.x * 4.0);
          edge = 1.0 - smoothstep(.80, .98, outline);
          if (edge <= .01) discard;
        } else {
          for (int i = 0; i < 3; i++) {
            vec2 delta = abs(p - refuges[i]);
            if (max(delta.x, delta.y) <= 2.0) discard;
          }
        }

        vec2 slope = vec2(
          .021 * cos(dot(p, vec2(2.3, .7)) + time * 1.15)
            + .015 * sin(dot(p, vec2(5.2, -2.4)) - time * 1.9),
          .025 * cos(dot(p, vec2(-1.2, 2.9)) - time * 1.5)
            + .012 * sin(dot(p, vec2(2.2, 6.0)) + time * 2.1));
        if (rain > 0.0 && !reduced) {
          slope += rain * (.075 * dropRipples(p * 1.24, 1.7, 3.1)
            + .04 * dropRipples(p * 2.25 + 3.5, 1.45, 7.8));
        }

        float arc = 0.0;
        float flare = 0.0;
        if (shock >= 0.0) {
          vec2 delta = p - impact;
          float radius = length(delta);
          float arrival = reduced ? 1.0 : smoothstep(radius / 29.0, radius / 29.0 + .14, shock);
          float fade = reduced ? .72 : 1.0 - smoothstep(1.6, 2.4, shock);
          float flicker = reduced ? 1.0 : .8 + .2 * sin(shock * 29.0);
          flare = exp(-radius * .44) * arrival * fade * flicker;
          float angle = radius > .002 ? atan(delta.y, delta.x) : 0.0;
          float branch = abs(sin(5.0 * angle + .65 * sin(radius * 3.7) + .22 * cos(radius * 11.0)));
          float fork = abs(sin(9.0 * angle - radius * .26 + .3 * sin(radius * 7.0)));
          float width = .34 / (1.0 + radius * .35);
          float outer = 1.0 - smoothstep(16.0, 31.0, radius);
          arc = (1.0 - smoothstep(width, width + .075, branch)
            + .36 * (1.0 - smoothstep(width * .65, width + .05, fork))) * arrival * fade * flicker * outer;
          if (!reduced) {
            float ring = radius - shock * 9.0;
            slope += delta / max(1.0, radius) * sin(ring * 7.0) * exp(-abs(ring) * .52)
              * exp(-shock * 1.55) * .25;
          }
        }

        vec3 normal = normalize(vec3(slope.x, 1.0, slope.y));
        vec3 view = normalize(cameraPosition - surface);
        vec3 reflected = reflect(-view, normal);
        float fresnel = .025 + .975 * pow(1.0 - clamp(dot(view, normal), 0.0, 1.0), 5.0);
        float sky = smoothstep(0.0, .7, reflected.y);
        vec3 reflection = mix(vec3(.12, .19, .25), vec3(.28, .4, .54), sky);
        float skyGlint = pow(max(0.0, dot(reflected, normalize(vec3(-.38, .63, -.5)))), 34.0);
        float broadGlint = pow(max(0.0, dot(reflected, normalize(vec3(.6, .4, .2)))), 13.0);
        float depth = .5 + .5 * sin(dot(p, vec2(.31, .23))) * cos(dot(p, vec2(-.19, .43)));
        vec3 tint = mix(vec3(.029, .056, .066), vec3(.060, .102, .126), depth);
        vec3 color = mix(tint, reflection, fresnel * .78);
        color += vec3(.52, .70, .94) * (skyGlint * .43 + broadGlint * .075);
        color += vec3(.12, .37, .83) * flare + vec3(.46, .79, 1.0) * arc * .74;
        float fog = 1.0 - exp(-pow(fogDensity * max(0.0, viewDepth), 2.0));
        float opacity = (.46 + fresnel * .37 + max(skyGlint * .18, arc * .26)) * edge;
        gl_FragColor = vec4(mix(color, fogColor, fog), clamp(opacity, 0.0, .95));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}
