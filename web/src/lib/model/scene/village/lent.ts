// What the village is drawn with, handed over by the viewer as a visit opens. The village's files load on
// their own and bring no second door to Three.js (RFC-021), so each takes the engine from here.
import type * as T from 'three';
import type { Kit } from './kit.ts';

export let ACESFilmicToneMapping: typeof T.ACESFilmicToneMapping;
export let AdditiveBlending: typeof T.AdditiveBlending;
export let BackSide: typeof T.BackSide;
export let Box3: typeof T.Box3;
export type Box3 = T.Box3;
export let BoxGeometry: typeof T.BoxGeometry;
export type BoxGeometry = T.BoxGeometry;
export let BufferAttribute: typeof T.BufferAttribute;
export type BufferAttribute = T.BufferAttribute;
export let BufferGeometry: typeof T.BufferGeometry;
export type BufferGeometry = T.BufferGeometry;
export let CanvasTexture: typeof T.CanvasTexture;
export type CanvasTexture = T.CanvasTexture;
export let CatmullRomCurve3: typeof T.CatmullRomCurve3;
export type CatmullRomCurve3 = T.CatmullRomCurve3;
export let CircleGeometry: typeof T.CircleGeometry;
export type CircleGeometry = T.CircleGeometry;
export let Color: typeof T.Color;
export type Color = T.Color;
export let ConeGeometry: typeof T.ConeGeometry;
export type ConeGeometry = T.ConeGeometry;
export let Curve: typeof T.Curve;
export type Curve<V extends T.Vector2 | T.Vector3 = T.Vector3> = T.Curve<V>;
export let CylinderGeometry: typeof T.CylinderGeometry;
export type CylinderGeometry = T.CylinderGeometry;
export let Data3DTexture: typeof T.Data3DTexture;
export type Data3DTexture = T.Data3DTexture;
export let DataTexture: typeof T.DataTexture;
export type DataTexture = T.DataTexture;
export let DirectionalLight: typeof T.DirectionalLight;
export type DirectionalLight = T.DirectionalLight;
export let DoubleSide: typeof T.DoubleSide;
export let Euler: typeof T.Euler;
export type Euler = T.Euler;
export let Float32BufferAttribute: typeof T.Float32BufferAttribute;
export type Float32BufferAttribute = T.Float32BufferAttribute;
export let FogExp2: typeof T.FogExp2;
export type FogExp2 = T.FogExp2;
export let Group: typeof T.Group;
export type Group = T.Group;
export let HemisphereLight: typeof T.HemisphereLight;
export type HemisphereLight = T.HemisphereLight;
export let IcosahedronGeometry: typeof T.IcosahedronGeometry;
export type IcosahedronGeometry = T.IcosahedronGeometry;
export let InstancedBufferAttribute: typeof T.InstancedBufferAttribute;
export type InstancedBufferAttribute = T.InstancedBufferAttribute;
export let InstancedMesh: typeof T.InstancedMesh;
export type InstancedMesh = T.InstancedMesh;
export let LOD: typeof T.LOD;
export type LOD = T.LOD;
export let LatheGeometry: typeof T.LatheGeometry;
export type LatheGeometry = T.LatheGeometry;
export let LinearFilter: typeof T.LinearFilter;
export let LinearMipmapLinearFilter: typeof T.LinearMipmapLinearFilter;
export let Material: typeof T.Material;
export type Material = T.Material;
export let MathUtils: typeof T.MathUtils;
export let Matrix4: typeof T.Matrix4;
export type Matrix4 = T.Matrix4;
export let Mesh: typeof T.Mesh;
export type Mesh = T.Mesh;
export let MeshBasicMaterial: typeof T.MeshBasicMaterial;
export type MeshBasicMaterial = T.MeshBasicMaterial;
export let MeshStandardMaterial: typeof T.MeshStandardMaterial;
export type MeshStandardMaterial = T.MeshStandardMaterial;
export let Object3D: typeof T.Object3D;
export type Object3D = T.Object3D;
export let OctahedronGeometry: typeof T.OctahedronGeometry;
export type OctahedronGeometry = T.OctahedronGeometry;
export let PerspectiveCamera: typeof T.PerspectiveCamera;
export type PerspectiveCamera = T.PerspectiveCamera;
export let PlaneGeometry: typeof T.PlaneGeometry;
export type PlaneGeometry = T.PlaneGeometry;
export let PointLight: typeof T.PointLight;
export type PointLight = T.PointLight;
export let Points: typeof T.Points;
export type Points = T.Points;
export let PointsMaterial: typeof T.PointsMaterial;
export type PointsMaterial = T.PointsMaterial;
export let Quaternion: typeof T.Quaternion;
export type Quaternion = T.Quaternion;
export let RGBAFormat: typeof T.RGBAFormat;
export let Ray: typeof T.Ray;
export type Ray = T.Ray;
export let SRGBColorSpace: typeof T.SRGBColorSpace;
export let Scene: typeof T.Scene;
export type Scene = T.Scene;
export let ShaderMaterial: typeof T.ShaderMaterial;
export type ShaderMaterial = T.ShaderMaterial;
export let SphereGeometry: typeof T.SphereGeometry;
export type SphereGeometry = T.SphereGeometry;
export let Spherical: typeof T.Spherical;
export type Spherical = T.Spherical;
export let Sprite: typeof T.Sprite;
export type Sprite = T.Sprite;
export let SpriteMaterial: typeof T.SpriteMaterial;
export type SpriteMaterial = T.SpriteMaterial;
export let Texture: typeof T.Texture;
export type Texture = T.Texture;
export let TorusGeometry: typeof T.TorusGeometry;
export type TorusGeometry = T.TorusGeometry;
export let Triangle: typeof T.Triangle;
export type Triangle = T.Triangle;
export let TubeGeometry: typeof T.TubeGeometry;
export type TubeGeometry = T.TubeGeometry;
export let Vector2: typeof T.Vector2;
export type Vector2 = T.Vector2;
export let Vector3: typeof T.Vector3;
export type Vector3 = T.Vector3;
export let Vector4: typeof T.Vector4;
export type Vector4 = T.Vector4;
export let WebGLRenderer: typeof T.WebGLRenderer;
export type WebGLRenderer = T.WebGLRenderer;
export let OrbitControls: Kit['OrbitControls'];
export let mergeGeometries: Kit['mergeGeometries'];
export let toCreasedNormals: Kit['toCreasedNormals'];
export let buildCopies: Kit['buildCopies'];
export let buildCraft: Kit['buildCraft'];
export let createMaterials: Kit['createMaterials'];
export let heldCraft: Kit['heldCraft'];
export let sealedIn: Kit['sealedIn'];
export type OrbitControls = InstanceType<Kit['OrbitControls']>;

export function hold(kit: Kit) {
	({
		ACESFilmicToneMapping,
		AdditiveBlending,
		BackSide,
		Box3,
		BoxGeometry,
		BufferAttribute,
		BufferGeometry,
		CanvasTexture,
		CatmullRomCurve3,
		CircleGeometry,
		Color,
		ConeGeometry,
		Curve,
		CylinderGeometry,
		Data3DTexture,
		DataTexture,
		DirectionalLight,
		DoubleSide,
		Euler,
		Float32BufferAttribute,
		FogExp2,
		Group,
		HemisphereLight,
		IcosahedronGeometry,
		InstancedBufferAttribute,
		InstancedMesh,
		LOD,
		LatheGeometry,
		LinearFilter,
		LinearMipmapLinearFilter,
		Material,
		MathUtils,
		Matrix4,
		Mesh,
		MeshBasicMaterial,
		MeshStandardMaterial,
		Object3D,
		OctahedronGeometry,
		PerspectiveCamera,
		PlaneGeometry,
		PointLight,
		Points,
		PointsMaterial,
		Quaternion,
		RGBAFormat,
		Ray,
		SRGBColorSpace,
		Scene,
		ShaderMaterial,
		SphereGeometry,
		Spherical,
		Sprite,
		SpriteMaterial,
		Texture,
		TorusGeometry,
		Triangle,
		TubeGeometry,
		Vector2,
		Vector3,
		Vector4,
		WebGLRenderer,
		OrbitControls,
		mergeGeometries,
		toCreasedNormals,
		buildCopies,
		buildCraft,
		createMaterials,
		heldCraft,
		sealedIn
	} = kit);
}

// The tests build the village straight from its files, with no viewer to hand the engine over. A build
// drops these lines.
if (import.meta.env.MODE === 'test') hold((await import('./kit.ts')).kit);
