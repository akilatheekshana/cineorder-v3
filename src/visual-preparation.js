// Candidate-only visual preparation. No files or commercial permissions granted.
export const backgroundCandidatesR104=[
  {
    "id": "candidate:aurora",
    "title": "Northern lights scenic aurora borealis",
    "creator": "Primmer, Rich and Rose, U.S. Fish and Wildlife Service",
    "source": "https://commons.wikimedia.org/wiki/File:Northern_lights_scenic_aurora_borealis.jpg",
    "license": "Public domain dedication (as stated on file page)",
    "licenseUrl": "https://commons.wikimedia.org/wiki/File:Northern_lights_scenic_aurora_borealis.jpg#Licensing",
    "attribution": "Primmer, Rich and Rose / U.S. Fish and Wildlife Service, via Wikimedia Commons",
    "themes": [
      "star-wars",
      "narnia"
    ],
    "evidence": "File page retrieved; named author and worldwide public-domain dedication with fallback permission. Original source and exact bytes not independently checked.",
    "retrieval": "page",
    "restrictions": "Verify original provenance and territorial rights; no endorsement.",
    "status": "candidate",
    "commercialClearance": false,
    "thirdPartyRightsReviewed": false,
    "changes": "None; not downloaded or imported",
    "checked": "2026-12-12"
  },
  {
    "id": "candidate:ocean-surface",
    "title": "Surface layer of the ocean",
    "creator": "NOAA",
    "source": "https://commons.wikimedia.org/wiki/File:Surface_layer_of_the_ocean.jpg",
    "license": "US federal government work (US public domain)",
    "licenseUrl": "https://commons.wikimedia.org/wiki/File:Surface_layer_of_the_ocean.jpg#Licensing",
    "attribution": "NOAA, via Wikimedia Commons",
    "themes": [
      "pirates",
      "avatar"
    ],
    "evidence": "Indexed file record identifies NOAA as author and describes US federal-government public domain status.",
    "retrieval": "indexed",
    "restrictions": "Confirm original file, current licence and territorial rights before use; original width only 960 px.",
    "status": "candidate",
    "commercialClearance": false,
    "thirdPartyRightsReviewed": false,
    "changes": "None; not downloaded or imported",
    "checked": "2026-12-12"
  },
  {
    "id": "candidate:iceland-waterfall",
    "title": "Small Waterfall in Iceland",
    "creator": "Unkn0wnCat (Wikimedia username; creator role requires direct review)",
    "source": "https://commons.wikimedia.org/wiki/File:Small_Waterfall_in_Iceland.jpg",
    "license": "CC BY 4.0 (indexed)",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "attribution": "Small Waterfall in Iceland — creator to be confirmed, via Wikimedia Commons",
    "themes": [
      "middle-earth",
      "how-to-train-your-dragon"
    ],
    "evidence": "Indexed file listing identifies CC BY 4.0 and username; direct page retrieval unavailable.",
    "retrieval": "indexed",
    "restrictions": "Do not approve until creator, original file and licence are directly verified; retain credit, licence and modification notices.",
    "status": "candidate",
    "commercialClearance": false,
    "thirdPartyRightsReviewed": false,
    "changes": "None; not downloaded or imported",
    "checked": "2026-12-12"
  }
];
export const typographyCandidates=[
  {
    "id": "inter",
    "kind": "font",
    "name": "Inter",
    "license": "OFL-1.1",
    "source": "https://github.com/rsms/inter",
    "terms": "https://github.com/rsms/inter/blob/master/LICENSE.txt",
    "rule": "Retain font copyright and OFL notices; observe reserved font names for modifications; use local WOFF2 after version review.",
    "status": "candidate",
    "commercialClearance": false
  },
  {
    "id": "manrope",
    "kind": "font",
    "name": "Manrope",
    "license": "OFL-1.1",
    "source": "https://github.com/google/fonts/tree/main/ofl/manrope",
    "terms": "https://github.com/google/fonts/blob/main/ofl/manrope/OFL.txt",
    "rule": "Retain font copyright and OFL notices; verify exact version and modification naming conditions.",
    "status": "candidate",
    "commercialClearance": false
  },
  {
    "id": "lucide",
    "kind": "icon",
    "name": "Lucide",
    "license": "ISC; Feather-derived icons MIT",
    "source": "https://lucide.dev/license",
    "terms": "https://lucide.dev/license",
    "rule": "Retain ISC notice and MIT notice for Feather-derived icons; import only selected non-brand icons after version review.",
    "status": "candidate",
    "commercialClearance": false
  },
  {
    "id": "tabler",
    "kind": "icon",
    "name": "Tabler Icons",
    "license": "MIT",
    "source": "https://github.com/tabler/tabler-icons",
    "terms": "https://github.com/tabler/tabler-icons/blob/main/LICENSE",
    "rule": "Retain copyright and MIT permission notice; use selected generic icons, not marks implying affiliation.",
    "status": "candidate",
    "commercialClearance": false
  }
];
export const saferMotifDirections={
  "wizarding-world": "Layered atmospheric arcs without franchise insignia",
  "the-batman": "Rain and skyline geometry without bat silhouette",
  "x-men": "Abstract intersecting light beams without circular X",
  "dcu": "Atmospheric gradient without diamond emblem",
  "alien": "Deep-space texture without creature silhouette",
  "terminator": "Industrial grids without a face",
  "ghostbusters": "Fog and light without ghost silhouette",
  "marvel": "Abstract cinematic light bars without rectangular logo",
  "predator": "Forest atmosphere without targeting symbol",
  "percy-jackson": "Ocean ripples without trident",
  "despicable-me": "Abstract industrial light without character-like geometry"
};
export const imageProfiles=Object.freeze({mobile:{width:640,maxHeight:640,maxBytes:90000},tablet:{width:960,maxHeight:960,maxBytes:160000},desktop:{width:1600,maxHeight:1600,maxBytes:280000}});
export function validatePreparedImage(v){
 if(!v||!Object.hasOwn(imageProfiles,v.profile))return false;
 const p=imageProfiles[v.profile];
 return v.format==="webp"&&Number.isInteger(v.width)&&v.width>0&&v.width<=p.width&&Number.isInteger(v.height)&&v.height>0&&v.height<=p.maxHeight&&Number.isInteger(v.bytes)&&v.bytes>0&&v.bytes<=p.maxBytes&&typeof v.sha256==="string"&&/^[a-f0-9]{64}$/.test(v.sha256)&&typeof v.originalSha256==="string"&&/^[a-f0-9]{64}$/.test(v.originalSha256)&&typeof v.path==="string"&&/^media-review\/[a-z0-9-]+-(?:mobile|tablet|desktop)\.webp$/.test(v.path)&&v.path.endsWith("-"+v.profile+".webp")&&v.status==="prepared-not-approved";
}
export function attributionRecord(c,changes){
 if(!c||typeof changes!=="string"||!changes.trim())return null;
 const keys=["title","creator","source","license","licenseUrl","attribution"];
 if(!keys.every(k=>typeof c[k]==="string"&&c[k].trim()))return null;
 for(const k of ["source","licenseUrl"]){try{const u=new URL(c[k]);if(u.protocol!=="https:"||u.username||u.password)return null;}catch{return null;}}
 return {title:c.title,creator:c.creator,source:c.source,license:c.license,licenseUrl:c.licenseUrl,credit:c.attribution,changes,commercialClearance:false};
}
