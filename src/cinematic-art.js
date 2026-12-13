import {atmosphere} from "./atmospheric-art.js";
// Original geometric illustrations created for Cineorder V3; no external media or logos.
import {sceneGeometry} from "./world-compositions.js";
const motifs = {
  "default": [
    "#e3c17d",
    "#142740",
    "M-20 176 Q160 -80 370 180 M-20 205 Q160 -40 370 205 M76 184 A104 104 0 1 1 284 184 M110 184 A70 70 0 1 1 250 184 M180 34V250 M75 144H286"
  ],
  "star-wars": [
    "#76b7ff",
    "#122347",
    "M-20 195 Q180 -65 380 195 M20 210 Q180 -20 340 210 M114 116 A66 66 0 1 1 246 116 A66 66 0 1 1 114 116 M180 14V218 M68 116H292"
  ],
  "wizarding-world": [
    "#d2b1ff",
    "#2d2048",
    "M0 210Q88 16 180 210 M80 210Q170 -22 270 210 M168 210Q260 26 360 210 M0 214H360"
  ],
  "middle-earth": [
    "#bad49c",
    "#253c2c",
    "M-10 180L75 76L118 133L186 35L268 143L310 98L370 180 M20 187Q108 156 168 188T340 185 M130 94L186 35L217 88 M144 196A36 36 0 1 1 216 196"
  ],
  "monsterverse": [
    "#65d6c5",
    "#12383e",
    "M0 190L28 165L55 175L86 99L110 155L149 40L174 119L214 70L245 155L279 114L311 181L360 190 M-10 210Q180 174 370 210 M-10 228Q180 195 370 228"
  ],
  "planet-of-the-apes": [
    "#e3bf82",
    "#473122",
    "M0 187Q65 90 120 182T230 176T360 172 M90 187V100L125 78V187 M155 187V61L185 35L215 61V187 M240 187V119L270 98V187"
  ],
  "john-wick": [
    "#f2a5c0",
    "#421c35",
    "M80 220L220 12 M140 220L280 12 M26 220L166 12 M75 113H285 M180 25L249 113L180 202L111 113Z M180 60L220 113L180 166L140 113Z"
  ],
  "mission-impossible": [
    "#b7c9e1",
    "#253342",
    "M20 113H340 M180 0V226 M90 113A90 90 0 1 1 270 113A90 90 0 1 1 90 113 M133 113A47 47 0 1 1 227 113A47 47 0 1 1 133 113 M180 113L267 28"
  ],
  "hunger-games": [
    "#ffba73",
    "#49291e",
    "M180 26C105 100 95 145 180 204C265 145 255 100 180 26Z M180 84C144 128 152 160 180 177C208 160 216 128 180 84Z M35 195L180 146L325 195"
  ],
  "dc-extended-universe": [
    "#a7b9ff",
    "#202d52",
    "M180 18L296 69V151L180 211L64 151V69Z M180 47L264 84V135L180 179L96 135V84Z M180 18V211 M64 69L296 151 M296 69L64 151"
  ],
  "jurassic": [
    "#8ed6a2",
    "#1c3a2e",
    "M180 222V22 M180 75Q108 0 70 48Q115 98 180 75 M180 115Q251 23 302 59Q250 132 180 115 M180 157Q95 90 45 141Q110 191 180 157 M180 190Q252 127 310 169Q249 212 180 190"
  ],
  "fast-and-furious": [
    "#ffae7e",
    "#482b24",
    "M20 220L150 0 M75 220L177 0 M285 220L183 0 M340 220L210 0 M0 180H360 M0 201H360 M180 45L180 80 M180 116L180 153 M180 190V220"
  ],
  "avatar": [
    "#7ae3ee",
    "#123c50",
    "M0 192Q60 65 120 150T240 150T360 70 M0 216Q60 85 120 170T240 170T360 90 M80 0Q130 75 80 125T80 225 M280 0Q230 75 280 125T280 225 M160 120A20 20 0 1 1 200 120A20 20 0 1 1 160 120"
  ],
  "dune": [
    "#e9c37e",
    "#4c3325",
    "M0 161Q88 52 180 161T360 161 M0 192Q80 103 160 192T360 192 M0 220Q120 146 240 220 M135 77A45 45 0 1 1 225 77A45 45 0 1 1 135 77"
  ],
  "indiana-jones": [
    "#e7bd81",
    "#463527",
    "M44 190L180 32L316 190Z M80 190L180 72L280 190 M180 32V190 M125 190V137H235V190 M24 204H336 M153 138V104H207V138"
  ],
  "pirates": [
    "#a3e0e4",
    "#173848",
    "M180 20V190 M180 38Q98 72 180 145 M180 38Q265 72 180 145 M70 162H290L260 190H100Z M0 208Q45 188 90 208T180 208T270 208T360 208"
  ],
  "dark-knight": [
    "#c3ccd9",
    "#262b39",
    "M25 208V105H71V75H112V208 M122 208V55H163V24H198V208 M210 208V105H252V70H297V208 M305 208V127H335V208 M0 208H360"
  ],
  "the-batman": [
    "#ff929d",
    "#4b202b",
    "M0 220V119H45V220H66V75H112V220H154V137H201V220H236V98H278V220H302V152H360 M10 5L75 112 M98 0L163 107 M224 0L289 107"
  ],
  "dcu": [
    "#94cbff",
    "#20394e",
    "M0 190Q90 158 180 190T360 190 M0 215H360 M15 176L110 55 M100 176L245 17 M245 176L350 62"
  ],
  "pacific-rim": [
    "#86dcd2",
    "#1a3c41",
    "M180 12L262 58V154L180 212L98 154V58Z M180 42L230 76V136L180 172L130 136V76Z M98 58L35 91V159L98 154 M262 58L325 91V159L262 154 M180 12V212"
  ],
  "x-men": [
    "#d2b1fa",
    "#34254c",
    "M-15 190L108 20 M38 226L190 0 M146 226L318 0 M212 226L375 18 M0 196H360"
  ],
  "defenders": [
    "#f0a0a8",
    "#48252e",
    "M24 210V120H60V92H95V210 M104 210V70H145V95H174V210 M186 210V32H227V210 M240 210V105H285V76H335V210 M0 210H360 M0 172H360"
  ],
  "planet-classic": [
    "#e0cba2",
    "#433929",
    "M180 20A83 83 0 1 1 180 186A83 83 0 1 1 180 20 M72 105H288 M110 45L250 165 M0 208H360 M150 208V169 M210 208V169"
  ],
  "transformers": [
    "#a3c9ee",
    "#26374d",
    "M180 12L300 76V152L180 212L60 152V76Z M60 76L180 130L300 76 M180 130V212 M115 46V101 M245 46V101 M60 152L115 127 M300 152L245 127"
  ],
  "alien": [
    "#aed0ad",
    "#20352e",
    "M0 226L55 0 M86 226L113 0 M200 226L189 0 M300 226L270 0 M0 54H360 M0 188H360"
  ],
  "predator": [
    "#d6df95",
    "#343c23",
    "M18 226Q12 85 80 0 M85 226Q122 80 165 0 M202 226Q240 64 285 0 M304 226Q324 93 360 20 M0 190Q90 166 180 190T360 190"
  ],
  "conjuring": [
    "#e7bbce",
    "#422e3c",
    "M180 20L290 100V210H70V100Z M180 55L255 113V210H105V113Z M156 210V144H204V210 M142 113H166V137H142Z M194 113H218V137H194Z"
  ],
  "matrix": [
    "#a5f0bc",
    "#173b2b",
    "M35 0V226 M75 0V226 M115 0V226 M155 0V226 M195 0V226 M235 0V226 M275 0V226 M315 0V226 M35 42H75 M115 82H155 M195 125H235 M275 164H315 M75 195H115 M235 25H275"
  ],
  "percy-jackson": [
    "#e9cb82",
    "#153f55",
    "M0 154Q45 126 90 154T180 154T270 154T360 154 M0 184Q45 156 90 184T180 184T270 184T360 184 M0 213Q45 185 90 213T180 213T270 213T360 213"
  ],
  "back-to-the-future": [
    "#f2b66c",
    "#25374e",
    "M180 22A91 91 0 1 1 179 22 M180 45V113L230 80 M25 170H335 M25 190H335 M85 165L115 138H235L275 165"
  ],
  "the-mummy": [
    "#e9c383",
    "#493524",
    "M12 185L108 58L204 185Z M135 185L245 34L348 185Z M0 201H360 M65 165H150 M201 145H290 M245 34V185"
  ],
  "narnia": [
    "#c2dfac",
    "#253b39",
    "M100 202V32H260V202Z M180 32V202 M115 52H165V185H115Z M195 52H245V185H195Z M25 202L55 110L85 202 M275 202L305 110L335 202"
  ],
  "terminator": [
    "#e6a29a",
    "#382b34",
    "M0 185H360 M30 0V226 M106 0V226 M238 0V226 M319 0V226 M30 58H106 M106 140H238 M238 86H319"
  ],
  "ghostbusters": [
    "#b5e4c9",
    "#263a40",
    "M-20 174Q60 100 140 174T300 174T460 174 M-20 195Q60 132 140 195T300 195T460 195 M45 170V78 M135 170V95 M278 170V57"
  ],
  "james-bond": [
    "#c9c9d6",
    "#242d3a",
    "M38 55H322 M38 171H322 M180 27L282 113L180 199L78 113Z M180 57L248 113L180 169L112 113Z M25 113H335"
  ],
  "sonic": [
    "#78c7ff",
    "#172f57",
    "M55 160Q55 65 150 65H305 M30 186Q30 39 160 39H330 M180 82A48 48 0 1 1 179 82 M14 200H145 M212 147H342"
  ],
  "shrek": [
    "#b9db91",
    "#30402c",
    "M15 198Q80 145 150 198T345 198 M130 172V89L180 44L230 89V172 M151 172V124H209V172 M100 155Q43 110 75 75 M260 155Q317 110 285 75"
  ],
  "how-to-train-your-dragon": [
    "#92d5ec",
    "#243c4c",
    "M0 200L70 115L120 160L190 58L262 170L320 110L360 200 M65 68Q127 23 180 94Q235 23 295 68 M180 94V146 M145 116L180 94L215 116"
  ],
  "kung-fu-panda": [
    "#ecc078",
    "#492e2b",
    "M180 28A85 85 0 1 1 179 28 M180 28Q100 73 180 113T180 198 M15 208H345 M60 194V38 M300 194V38 M60 70L89 48 M300 70L271 48"
  ],
  "despicable-me": [
    "#f8d96c",
    "#323d4a",
    "M0 190L90 115H155L230 54H360 M0 213H360 M45 190V146 M166 190V104 M281 190V74 M22 32H108 M220 32H338"
  ],
  "marvel": [
    "#ffa5ab",
    "#4b232b",
    "M0 53H235 M90 82H360 M0 123H270 M120 154H360 M0 193H218"
  ]
};
export const worldArtIds=Object.freeze(Object.keys(motifs));
export function worldArt(id,variant="banner") {
 const key=Object.hasOwn(motifs,id)?id:"default";
 const [ink,base,path]=motifs[key],poster=variant==="poster",layer=sceneGeometry(key);
 // A true portrait canvas keeps the central scene in frame rather than cropping a landscape.
 const view=poster?"0 0 240 360":"0 0 360 226",w=poster?240:360,h=poster?360:226;
 const scene=poster?' transform="translate(0 104) scale(.666667)"':"";
 return '<div class="world-art '+(poster?'art-poster':'art-banner')+'" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'" preserveAspectRatio="xMidYMid meet" focusable="false"><rect width="'+w+'" height="'+h+'" fill="'+base+'"/>'+atmosphere(key,w,h,ink,base)+'<g class="legacy-motif"'+scene+'><path d="'+layer+'" fill="none" stroke="'+ink+'" stroke-width="18" opacity=".075"/><path d="'+layer+'" fill="none" stroke="'+ink+'" stroke-width="1.5" opacity=".28"/><path d="'+path+'" fill="none" stroke="'+ink+'" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity=".075"/><path d="'+path+'" fill="none" stroke="'+ink+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".86"/></g>'+(poster?'<path d="M22 28H218M22 332H218" stroke="'+ink+'" opacity=".3"/><path d="M22 48H100M140 312H218" stroke="'+ink+'" opacity=".22"/>':'')+'</svg></div>';
}
