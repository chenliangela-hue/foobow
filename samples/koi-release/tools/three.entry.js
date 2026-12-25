// Everything the sample takes from three@0.187.0. Rebuild:
//   esbuild tools/three.entry.js --bundle --minify --format=esm --legal-comments=none --outfile=vendor/three.js
export {
  WebGLRenderer, WebGLRenderTarget, Scene, Mesh, InstancedMesh, Points, Object3D, PerspectiveCamera, OrthographicCamera,
  BufferGeometry, BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry, PlaneGeometry, IcosahedronGeometry,
  SphereGeometry, CylinderGeometry, RawShaderMaterial, ShaderMaterial, DepthTexture, DataTexture, Data3DTexture, Texture, CanvasTexture, ImageBitmapLoader,
  Vector2, Vector3, Vector4, Matrix3, Matrix4, Quaternion, Color, Frustum, Sphere,
  HalfFloatType, UnsignedByteType, FloatType, UnsignedIntType, RGBAFormat, RGFormat, RedFormat, DepthFormat,
  NearestFilter, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, ClampToEdgeWrapping, MirroredRepeatWrapping,
  AdditiveBlending, NoBlending, NormalBlending, CustomBlending, OneFactor, OneMinusSrcAlphaFactor, ZeroFactor, AddEquation, SrcAlphaFactor,
  DoubleSide, FrontSide, BackSide, GLSL3, NoColorSpace, SRGBColorSpace, LinearSRGBColorSpace
} from 'three';
