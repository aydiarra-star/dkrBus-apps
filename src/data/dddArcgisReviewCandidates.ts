/**
 * Read-only quality findings for the DDD ArcGIS service edited 2024-09-24.
 * These are candidate crosswalks, never operational stop assignments.
 */
export interface DddArcgisDuplicateCandidate {
  sourceLineValue: 'ligne_218'
  candidateLine: '219'
  status: 'REVIEW_ONLY'
  sourceObjectIds: readonly [number, number]
  sourceGlobalIds: readonly [string, string]
  stopName: string
  longitude: number
  latitude: number
}

export interface DddArcgisUnmatchedRouteCandidate {
  sourceLineValue: 'ligne_228'
  candidateLine: '228'
  status: 'REVIEW_ONLY'
  sourceObjectId: number
  sourceGlobalId: string
  stopName: string
  longitude: number
  latitude: number
  routeGeometryPresent: false
}

export const DDD_ARCGIS_LINE_219_DUPLICATE_CANDIDATES: readonly DddArcgisDuplicateCandidate[] = [
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [54, 293], sourceGlobalIds: ['643d3783-27b3-4f6e-a0d9-6fdd55bab65b', 'a6733c89-0e57-4999-a148-1218d966dc7d'], stopName: "Terminus Daroukhane", longitude: -17.3729852, latitude: 14.7820994 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [55, 294], sourceGlobalIds: ['28ee601f-c95b-4929-ba3f-b4c374e5f6a7', 'a18d25fc-ef1d-4494-9ea2-4df803bd1bd1'], stopName: "Arret Stade de Ndiarème", longitude: -17.3780801, latitude: 14.780455 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [56, 295], sourceGlobalIds: ['8a7eec14-2c25-4dc0-8805-01c6d9e8ec6f', '739a397e-f44a-4792-bd91-0fe84d2ff582'], stopName: "Arret Terminus DDD Guédiawaye", longitude: -17.3888232, latitude: 14.7734191 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [57, 296], sourceGlobalIds: ['e7fc86b3-a753-4435-8128-bc2ce20e96ff', 'ad3000b8-5f31-44d3-8806-d0c2355fb996'], stopName: "Arret Rond Point Marché Jeudi", longitude: -17.4014202, latitude: 14.7757816 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [58, 297], sourceGlobalIds: ['a1a481fb-16df-4ce6-b922-3b55a9ad13b3', '512fe33f-ebe7-4a97-b788-979340d4077a'], stopName: "Arret Cité des Enseignements", longitude: -17.4044673, latitude: 14.7754001 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [59, 298], sourceGlobalIds: ['5c3bde12-79a4-48f5-85f7-c2f81ae6e654', 'a7d14a29-9e7d-49f0-860d-6ac3c61589b7'], stopName: "Arret Cité des Enseignements", longitude: -17.4081062, latitude: 14.7753071 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [60, 299], sourceGlobalIds: ['f0be993d-e03f-4afb-b0f8-d1ffa1f60aeb', '81af73d1-a5a7-48cd-b5e0-82b2e2bc55d0'], stopName: "Arret Case ba", longitude: -17.4297638, latitude: 14.7562357 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [61, 300], sourceGlobalIds: ['2e0be090-3352-4da0-a905-3da8a5614f4b', '3aee2bad-86c3-4fd3-abb7-e16208a8f470'], stopName: "Arret Sonatel", longitude: -17.4337283, latitude: 14.753758 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [62, 301], sourceGlobalIds: ['01102d5b-3c9c-4270-9a17-146a9681f927', 'd4b651cd-1484-4d43-90dc-0f2df542e8e8'], stopName: "Arret Route des Ndiayes", longitude: -17.4362477, latitude: 14.7522273 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [63, 302], sourceGlobalIds: ['c3d9e2da-45e3-4e9d-99fc-5df6428e82a7', 'f0759df2-884a-400e-819b-a1eddbb3033f'], stopName: "Arret Commissariat des P.A", longitude: -17.4410345, latitude: 14.7503839 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [64, 303], sourceGlobalIds: ['0c207acc-3519-4955-8722-cd53c2c4ec80', 'f465dfff-e2ff-45a3-913c-2e1fd51fcd3c'], stopName: "Arret Route des Ndiayes", longitude: -17.4440436, latitude: 14.7484945 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [65, 304], sourceGlobalIds: ['916eeb06-67a2-48e0-af5b-ec3778d6d242', 'a5f130ef-210a-4534-81d2-ecf4f671a497'], stopName: "Arret Route des Ndiayes", longitude: -17.4453793, latitude: 14.7469591 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [66, 305], sourceGlobalIds: ['348166dc-1506-4ca8-80a7-245072243663', '2fb45d34-6723-47c9-b1ce-6521ea0d7d9f'], stopName: "Arret Route des Ndiayes", longitude: -17.450285, latitude: 14.7423713 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [67, 306], sourceGlobalIds: ['771d89d8-c724-42f7-bae0-7fedd5de568d', 'f3a3b067-ff2e-43d7-8047-642a8158f457'], stopName: "Arret Route des Ndiayes", longitude: -17.4517206, latitude: 14.7413369 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [68, 307], sourceGlobalIds: ['08309ebe-d973-457f-9308-72ca49185f81', '0c175b3c-cd15-42b5-8d55-6f6976149e79'], stopName: "Arret Route des Ndiayes", longitude: -17.4541117, latitude: 14.7387625 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [69, 308], sourceGlobalIds: ['92129bb1-5590-4a47-91fa-f18fbd42c650', '89144635-d73c-44f1-9c94-083236ce0f55'], stopName: "Arret Route des Ndiayes", longitude: -17.4559989, latitude: 14.7351675 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [70, 309], sourceGlobalIds: ['b9f97ade-f234-46dc-9407-b17fd825cd58', '72de507a-7bc0-45e0-8679-48909fd1f0ca'], stopName: "Arret Route des Ndiayes", longitude: -17.4566596, latitude: 14.7311035 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [71, 310], sourceGlobalIds: ['5411471a-e6cd-4c49-8888-4f91b5aa9d07', '75f06b00-3172-4ae7-af2a-323bc8556296'], stopName: "Arret Rond Point 6", longitude: -17.4580762, latitude: 14.7276876 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [72, 311], sourceGlobalIds: ['c188fa3b-71a1-47bb-bc92-c42be37138c3', 'f51df2d7-074c-4094-931e-47ac187798d2'], stopName: "Arret Liberté 6", longitude: -17.4610662, latitude: 14.7243545 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [73, 312], sourceGlobalIds: ['6bce96a6-689e-4980-b7e2-87252916372f', 'd2b095d7-2706-4d93-bc1f-9a8c7f020799'], stopName: "Arret Liberté 6", longitude: -17.4627632, latitude: 14.7225707 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [74, 313], sourceGlobalIds: ['70f7a0bf-f54c-4d42-8d1a-2d71d6c65c0d', '1d5cd830-3956-49e4-a10f-f8d8c754ee4a'], stopName: "Arret 2 voies Sacré Coeur", longitude: -17.4650735, latitude: 14.719973 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [75, 314], sourceGlobalIds: ['7ff9f55f-9d9d-4f66-9a56-dc711af43964', '434d532a-058d-4b5d-a39e-806418583a82'], stopName: "Arret 2 voies Sacré Coeur", longitude: -17.4670129, latitude: 14.7178076 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [76, 315], sourceGlobalIds: ['9a3bee20-a545-45e5-9afd-64cee72c02f0', '8eb34828-bb94-4ae5-9225-c0ccdb102ce6'], stopName: "Arret 2 voies Sacré Coeur", longitude: -17.4704747, latitude: 14.7159668 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [77, 316], sourceGlobalIds: ['e42f6577-ea00-4e41-8519-76efcdffdce0', '58570043-29da-474f-8ef9-cf12debe167a'], stopName: "Arret Ancienne Piste", longitude: -17.4737399, latitude: 14.7142312 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [78, 317], sourceGlobalIds: ['4b28c9a7-751c-4a88-8621-f33b46d7d634', 'ca241eb8-d11a-431c-8e6e-c5dcea16bc3f'], stopName: "Arret Ancienne Piste", longitude: -17.4774536, latitude: 14.7122628 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [79, 318], sourceGlobalIds: ['ced19a9b-c9f7-43d4-a3d4-ea5b867d892d', '39e2a950-01aa-41ea-bbce-f72b8dd7df86'], stopName: "Arret Avenue Cheikh Anta Diop", longitude: -17.4819547, latitude: 14.7146852 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [80, 319], sourceGlobalIds: ['2188e2b1-1df9-43ec-8a98-ce6047a5efe7', '40a8448e-7b5f-41a7-8e7c-ec0457041833'], stopName: "Arret Avenue Cheikh Anta Diop", longitude: -17.4847529, latitude: 14.7169101 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [81, 320], sourceGlobalIds: ['53b5a3fb-c3ad-4b52-b02e-4e4916ed4d67', '6806939b-7e95-489d-b0bd-5e436787ad62'], stopName: "Arret Ouakam", longitude: -17.4869311, latitude: 14.7187685 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [82, 321], sourceGlobalIds: ['7bf051b2-825a-4505-88f6-b6dec227428b', '2c41bba4-109b-45a0-8e60-f5d1e799059c'], stopName: "Arret Ouakam", longitude: -17.4827925, latitude: 14.7245326 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [83, 322], sourceGlobalIds: ['cad3de7b-b166-4c12-96e1-b76ee6973265', '8143dc0a-a576-4d09-b8b8-8c2a5b00fb98'], stopName: "Arret Ouakam", longitude: -17.4829054, latitude: 14.7270584 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [84, 323], sourceGlobalIds: ['62226892-8b4b-43a4-b2e1-4f4160bb3b90', '4a38734c-8396-4d35-b394-a2ef4ddd6185'], stopName: "Arret Ouakam", longitude: -17.485199, latitude: 14.727452 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [85, 324], sourceGlobalIds: ['eed14c3b-51f0-4a30-ac87-cb7c061d255e', '5a2cc592-fc14-483c-a4c5-4790da2924f4'], stopName: "Arret Marché Ouakam", longitude: -17.4911499, latitude: 14.7294203 },
  { sourceLineValue: 'ligne_218', candidateLine: '219', status: 'REVIEW_ONLY', sourceObjectIds: [86, 325], sourceGlobalIds: ['80c29a71-e9da-46ab-89ef-205b526baeb1', '0880d31c-fbdb-44bb-9c9f-ed9087765d19'], stopName: "Arret Ouakam", longitude: -17.4929741, latitude: 14.7324517 },
]

export const DDD_ARCGIS_LINE_228_STOP_CANDIDATES: readonly DddArcgisUnmatchedRouteCandidate[] = [
  { sourceObjectId: 50, sourceGlobalId: '2e6d94ea-e879-47ea-8710-ba845708cd25', stopName: 'Terminus Gare Routière de Rufisque', longitude: -17.283517807770643, latitude: 14.721564740946796, sourceLineValue: 'ligne_228', candidateLine: '228', status: 'REVIEW_ONLY', routeGeometryPresent: false },
  { sourceObjectId: 51, sourceGlobalId: 'f5354945-11fe-48d4-8d92-823f492472b4', stopName: 'Arret Gare Routière de Rufisque', longitude: -17.28255489835683, latitude: 14.720495497421776, sourceLineValue: 'ligne_228', candidateLine: '228', status: 'REVIEW_ONLY', routeGeometryPresent: false },
  { sourceObjectId: 52, sourceGlobalId: '3c7c38a2-db78-42ec-96b5-4bc9193fec94', stopName: 'Arret Mairie de Yène', longitude: -17.14723164778281, latitude: 14.606336930018829, sourceLineValue: 'ligne_228', candidateLine: '228', status: 'REVIEW_ONLY', routeGeometryPresent: false },
  { sourceObjectId: 53, sourceGlobalId: 'c7af9e98-3775-4bfe-b69a-7c5f3f7d6b08', stopName: 'Terminus Toubab Dialaw/Rufisque', longitude: -17.174048292528326, latitude: 14.640461082599545, sourceLineValue: 'ligne_228', candidateLine: '228', status: 'REVIEW_ONLY', routeGeometryPresent: false },
]
