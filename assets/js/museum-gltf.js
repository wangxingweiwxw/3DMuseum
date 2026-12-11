import {GLTFLoader as BaseLoader} from 'three/addons/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
const decoder=new DRACOLoader().setDecoderPath(new URL('../vendor/three/examples/jsm/libs/draco/gltf/',import.meta.url).href);
export class GLTFLoader extends BaseLoader {constructor(manager){super(manager);this.setDRACOLoader(decoder);}}
