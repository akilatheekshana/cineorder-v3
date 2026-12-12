// Phase 04-C.1: inventory, not clearance. No third-party media imported.
import catalogue from "./catalogue.js";
import {worldArtIds} from "./cinematic-art.js";
export const mediaProviders=[
  {
    "id": "commons",
    "name": "Wikimedia Commons",
    "url": "https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia",
    "scope": "File-specific free licence or public domain; confirm author, licence version, attribution, adaptations and non-copyright rights.",
    "use": "Potential photographs or genuinely public-domain historic artwork; not blanket approval for movie posters."
  },
  {
    "id": "openverse",
    "name": "Openverse",
    "url": "https://openverse.org/about",
    "scope": "Discovery index of open-licensed works; verify original file page and commercial-compatible licence.",
    "use": "Search for candidate thematic photographs; reject NC and incompatible terms."
  },
  {
    "id": "unsplash",
    "name": "Unsplash (free collection)",
    "url": "https://unsplash.com/license",
    "scope": "Free commercial copyright licence subject to restrictions and separate depicted-person/property/brand rights.",
    "use": "Generic landscapes, textures and atmosphere; not official franchise artwork."
  },
  {
    "id": "pexels",
    "name": "Pexels",
    "url": "https://www.pexels.com/license/",
    "scope": "Free commercial use subject to restrictions including endorsement, trademark and standalone distribution.",
    "use": "Generic background photos; check each asset, not brand or poster substitution."
  },
  {
    "id": "nasa",
    "name": "NASA",
    "url": "https://www.nasa.gov/nasa-brand-center/images-and-media/",
    "scope": "Generally available NASA imagery with exceptions for third-party works, identifiers, people and endorsement.",
    "use": "Space-themed imagery with credit and per-file review; avoid logos and identifiable people."
  }
];
const review="pending-owner-rights-and-motif-review";
export const runtimeAssets=[
 ...worldArtIds.map(id=>({id:"illustration:"+id,kind:"generated-svg",source:"src/cinematic-art.js",creator:"Project-generated geometry; authorship/ownership not certified",license:null,attribution:"Original universe illustration, not official artwork",changes:"R111 adds individually configured atmospheric layers and separate portrait composition; 11 flagged motifs replaced with abstract scenery. Ownership and similarity review still pending.",status:"staging-fallback",commercialClearance:false,review})),
 {id:"favicon",kind:"generated-svg",source:"src/worker.js#/favicon.svg",creator:"Project-generated geometry; ownership not certified",license:null,attribution:"Cineorder.Top project mark",changes:"None recorded",status:"staging-fallback",commercialClearance:false,review:"Brand mark ownership and similarity review pending"},
 {id:"brand-mark",kind:"css-icon",source:"src/foundation-css.js#.brand-mark",creator:"Project-generated CSS geometry; ownership not certified",license:null,attribution:"Cineorder.Top project mark",changes:"None recorded",status:"staging-fallback",commercialClearance:false,review:"Brand mark ownership and similarity review pending"},
 {id:"system-font",kind:"system-font",source:"src/foundation-css.js#:root",creator:"Visitor operating system",license:null,attribution:null,changes:"None; font files not distributed",status:"system-provided",commercialClearance:false,review:"No font distribution; new bundled fonts require separate licence review"}
];
export const legacyCoverReferences=catalogue.filter(g=>!g.url).flatMap(g=>g.entries.filter(e=>typeof e.cover==="string"&&e.cover).map(e=>({id:"legacy-cover:"+e.id,titleId:e.id,path:e.cover,kind:"legacy-reference",creator:null,license:null,attribution:null,changes:null,status:"not-served-unapproved",commercialClearance:false,review:"Inherited filename only; file and rights not established"})));
export function assetInventory(){const a=[...runtimeAssets,...legacyCoverReferences];return {total:a.length,runtime:runtimeAssets.length,motifs:worldArtIds.length,legacy:legacyCoverReferences.length,commerciallyCleared:a.filter(x=>x.commercialClearance).length,assets:a};}
// Fail closed: a provider being a candidate is not a file-level approval.
const nonempty=v=>typeof v==="string"&&v.trim().length>0;
const https=v=>{try{const u=new URL(v);return u.protocol==="https:"&&!u.username&&!u.password;}catch{return false;}};
const validDate=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
export function isCommercialAssetApproved(asset){
 return !!asset&&asset.kind!=="legacy-reference"&&asset.commercialClearance===true&&asset.status==="approved"&&asset.commercialUseAllowed===true&&asset.modificationsAllowed===true&&asset.thirdPartyRightsReviewed===true&&["id","license","creator","evidence","attribution","changes","reviewer"].every(k=>nonempty(asset[k]))&&https(asset.source)&&https(asset.licenseUrl)&&validDate(asset.reviewDate)&&typeof asset.sha256==="string"&&/^[a-f0-9]{64}$/.test(asset.sha256)&&typeof asset.localPath==="string"&&/^assets\/approved\/[a-zA-Z0-9_-]+\.(?:webp|png|jpg|jpeg)$/.test(asset.localPath);
}
