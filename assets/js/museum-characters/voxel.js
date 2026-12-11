// Minimal geometry helpers adapted from the user's 3Dschool/src/world/voxel.js.
import * as THREE from 'three';
const materials=new Map();
function material(color){if(!materials.has(color))materials.set(color,new THREE.MeshLambertMaterial({color,flatShading:true}));return materials.get(color);}
export function box(parent,w,h,d,color,x,y,z){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material(color));mesh.position.set(x,y,z);mesh.castShadow=true;parent.add(mesh);return mesh;}
export function sphere(parent,r,color,x,y,z,segments=8){const mesh=new THREE.Mesh(new THREE.SphereGeometry(r,segments,segments),material(color));mesh.position.set(x,y,z);mesh.castShadow=true;parent.add(mesh);return mesh;}
