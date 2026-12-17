import * as THREE from 'three';

export interface JewelleryMaterialSet {
  metal: THREE.MeshPhysicalMaterial;
  diamond: THREE.MeshPhysicalMaterial;
  emerald: THREE.MeshPhysicalMaterial;
  pearl: THREE.MeshPhysicalMaterial;
  ruby: THREE.MeshPhysicalMaterial;
  dispose: () => void;
}

export function createRealisticMetalMaterial(metalColor: string): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(metalColor),
    metalness: 1.0,
    roughness: 0.13,
    clearcoat: 0.28,
    clearcoatRoughness: 0.07,
    reflectivity: 1.0,
    envMapIntensity: 2.15,
  });
}

export function createRealisticEmeraldMaterial(forTransparentOverlay = false): THREE.MeshPhysicalMaterial {
  if (forTransparentOverlay) {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#066B3C'),
      metalness: 0.06,
      roughness: 0.04,
      ior: 1.58,
      reflectivity: 0.95,
      specularIntensity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      sheen: 0.28,
      sheenColor: new THREE.Color('#27C47D'),
      envMapIntensity: 2.65,
    });
  }
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#087A45'),
    metalness: 0.0,
    roughness: 0.03,
    transmission: 0.82,
    ior: 1.58,
    thickness: 0.45,
    attenuationColor: new THREE.Color('#034525'),
    attenuationDistance: 0.35,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: 2.4,
  });
}

export function createRealisticDiamondMaterial(forTransparentOverlay = false): THREE.MeshPhysicalMaterial {
  if (forTransparentOverlay) {
    // Non-transmissive high-IOR physical sparkle so diamonds stay luminous over alpha-transparent WebGL canvas
    // and strictly obey depthTest against the 3D finger occluder.
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#F5F9FF'),
      metalness: 0.16,
      roughness: 0.02,
      ior: 2.417,
      reflectivity: 1.0,
      specularIntensity: 1.0,
      specularColor: new THREE.Color('#FFFFFF'),
      clearcoat: 1.0,
      clearcoatRoughness: 0.01,
      iridescence: 0.48,
      iridescenceIOR: 1.72,
      envMapIntensity: 3.4,
    });
  }
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#FFFFFF'),
    metalness: 0.0,
    roughness: 0.02,
    transmission: 0.92,
    ior: 2.417,
    thickness: 0.48,
    reflectivity: 1.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: 2.8,
  });
}

export function createRealisticPearlMaterial(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#FBF4E9'),
    metalness: 0.06,
    roughness: 0.15,
    clearcoat: 0.88,
    clearcoatRoughness: 0.08,
    iridescence: 0.68,
    envMapIntensity: 1.55,
  });
}

export function createRealisticRubyMaterial(forTransparentOverlay = false): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#9E0B28'),
    metalness: forTransparentOverlay ? 0.06 : 0.0,
    roughness: 0.04,
    transmission: forTransparentOverlay ? 0 : 0.72,
    ior: 1.77,
    thickness: 0.4,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: 2.4,
  });
}

export function createJewelleryMaterialSet(
  metalColor: string,
  forTransparentOverlay = false
): JewelleryMaterialSet {
  const metal = createRealisticMetalMaterial(metalColor);
  const diamond = createRealisticDiamondMaterial(forTransparentOverlay);
  const emerald = createRealisticEmeraldMaterial(forTransparentOverlay);
  const pearl = createRealisticPearlMaterial();
  const ruby = createRealisticRubyMaterial(forTransparentOverlay);

  return {
    metal,
    diamond,
    emerald,
    pearl,
    ruby,
    dispose: () => {
      metal.dispose();
      diamond.dispose();
      emerald.dispose();
      pearl.dispose();
      ruby.dispose();
    },
  };
}

/**
 * Enhances single-mesh textured jewellery GLBs (e.g. Meshy AI models) in GPU shader space:
 * - Remaps dull baked gold/peach tones onto realistic lustrous precious metal (White/Yellow/Rose/Platinum)
 * - Drops matte roughness down to mirror-polished goldsmith sheen
 * - Enhances diamond whiteness & crisp facet sparkle + deepens emerald jewel saturation
 */
export function createEnhancedTexturedJewelMaterial(
  origMat: THREE.Material,
  metalColor: string,
  options?: { envMapIntensity?: number }
): THREE.MeshPhysicalMaterial {
  const std = origMat as THREE.MeshStandardMaterial;
  const targetColor = new THREE.Color(metalColor);

  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#FFFFFF'),
    map: std.map ?? null,
    normalMap: std.normalMap ?? null,
    normalScale: std.normalScale ? std.normalScale.clone() : new THREE.Vector2(1.05, 1.05),
    roughnessMap: std.roughnessMap ?? null,
    metalnessMap: std.metalnessMap ?? null,
    aoMap: std.aoMap ?? null,
    aoMapIntensity: std.aoMapIntensity ?? 1.0,
    metalness: 1.0,
    roughness: 0.5,
    ior: 2.1,
    reflectivity: 1.0,
    specularIntensity: 1.0,
    clearcoat: 0.45,
    clearcoatRoughness: 0.06,
    iridescence: 0.12,
    envMapIntensity: options?.envMapIntensity ?? 2.35,
    side: std.side ?? THREE.DoubleSide,
  });

  mat.userData.uTargetMetalColor = { value: targetColor };

  mat.customProgramCacheKey = () => 'lalithaa-enhanced-textured-jewel-v1';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTargetMetalColor = mat.userData.uTargetMetalColor;

    shader.fragmentShader =
      `uniform vec3 uTargetMetalColor;\n` + shader.fragmentShader;

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `#include <map_fragment>
      vec3 jwRawCol = diffuseColor.rgb;
      float jwMaxC = max(jwRawCol.r, max(jwRawCol.g, jwRawCol.b));
      float jwMinC = min(jwRawCol.r, min(jwRawCol.g, jwRawCol.b));
      float jwChroma = jwMaxC - jwMinC;
      float jwSat = jwMaxC > 0.001 ? jwChroma / jwMaxC : 0.0;
      float jwLum = dot(jwRawCol, vec3(0.299, 0.587, 0.114));

      float jwGreenDom = min(jwRawCol.g - jwRawCol.r, jwRawCol.g - jwRawCol.b * 0.92);
      float jwWEmerald = smoothstep(0.025, 0.11, jwGreenDom) * smoothstep(0.16, 0.40, jwSat);
      float jwWDiamond = (1.0 - smoothstep(0.11, 0.25, jwSat)) * smoothstep(0.16, 0.40, jwLum) * (1.0 - jwWEmerald);
      float jwWMetal = clamp(1.0 - jwWEmerald - jwWDiamond, 0.0, 1.0);

      vec3 jwMetalShade = uTargetMetalColor * mix(0.68, 1.24, clamp(jwLum * 1.42, 0.0, 1.0));
      vec3 jwDiamondShade = vec3(0.97, 0.985, 1.0) * mix(0.72, 1.28, clamp(jwLum * 1.18, 0.0, 1.0));
      vec3 jwEmeraldShade = vec3(0.012, 0.26, 0.095) * mix(0.78, 1.48, clamp(jwRawCol.g * 2.5, 0.0, 1.0));

      diffuseColor.rgb =
        jwMetalShade * jwWMetal +
        jwDiamondShade * jwWDiamond +
        jwEmeraldShade * jwWEmerald;
      `
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <roughnessmap_fragment>',
      `#include <roughnessmap_fragment>
      float jwMetalRough = clamp(roughnessFactor * 0.28, 0.10, 0.21);
      roughnessFactor =
        jwMetalRough * jwWMetal +
        0.03 * jwWDiamond +
        0.045 * jwWEmerald;
      `
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <metalnessmap_fragment>',
      `#include <metalnessmap_fragment>
      metalnessFactor =
        0.98 * jwWMetal +
        0.16 * jwWDiamond +
        0.04 * jwWEmerald;
      `
    );
  };

  mat.needsUpdate = true;
  return mat;
}
