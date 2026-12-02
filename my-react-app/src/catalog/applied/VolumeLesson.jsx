import { useState } from 'react'
import VisualChoiceLesson from '../lessons/VisualChoiceLesson.jsx'
import { VISUAL_CHOICE_TEXT } from '../lessons/visualChoiceText.js'
import { distinctOptions } from '../geometry/geometryModel.js'
import { volume, LAYER_EXAMPLE, volumePractice } from './measurement.js'
import '../geometry/measurement-extensions.css'

const COPY = {
  en: { ...VISUAL_CHOICE_TEXT.en, title: 'Build Volume in Layers',
    intro: 'Volume counts how many unit cubes fill a solid. Count the cubes in one layer, then multiply by the number of layers.',
    explore: 'Add layers of the same size. Watch the volume change.',
    layers: 'Layers', prompt: 'How many unit cubes are in all the layers?',
    unit: 'cubic units', describe: (w,d,h) => `${h} layers, each ${w} cubes wide and ${d} cubes deep.`,
    hint: 'Multiply width by depth to count one layer. Then multiply by the number of layers.',
    why: 'Lengths use units, flat area uses square units, and volume uses cubic units.' },
  bn: { ...VISUAL_CHOICE_TEXT.bn, title: 'স্তর দিয়ে আয়তন গড়ো',
    intro: 'একটি ঘনবস্তু ভরতে কতটি একক ঘনক লাগে, সেটাই আয়তন। এক স্তরের ঘনক গুনে স্তরের সংখ্যা দিয়ে গুণ করো।',
    explore: 'একই মাপের স্তর যোগ করো। আয়তন কীভাবে বদলায় দেখো।',
    layers: 'স্তর', prompt: 'সব স্তরে মোট কয়টি একক ঘনক আছে?',
    unit: 'ঘন একক', describe: (w,d,h) => `${h}টি স্তর। প্রতিটি স্তর ${w} ঘনক চওড়া ও ${d} ঘনক গভীর।`,
    hint: 'এক স্তর গুনতে প্রস্থ ও গভীরতা গুণ করো। তারপর স্তরের সংখ্যা দিয়ে গুণ করো।',
    why: 'দৈর্ঘ্যে একক, সমতল ক্ষেত্রফলে বর্গ একক আর আয়তনে ঘন একক ব্যবহার হয়।' },
}

function Diagram({ problem, copy }) {
  return <div className="volume-layers" role="img" aria-label={copy.describe(problem.width,problem.depth,problem.layers)}>
    {Array.from({ length:problem.layers }, (_,i) => <div key={i} className="volume-layer" aria-hidden="true"
      style={{gridTemplateColumns:`repeat(${problem.width}, 1fr)`}}>
      {Array.from({length:problem.width*problem.depth}, (_,n) => <span key={n}/>)}
    </div>)}
  </div>
}
const explain = (p,copy) => `${p.width} × ${p.depth} × ${p.layers} = ${volume(p)} ${copy.unit}.`
function Discover({copy}) {
  return <><p>{copy.intro}</p><Diagram problem={LAYER_EXAMPLE} copy={copy}/><p>{explain(LAYER_EXAMPLE,copy)}</p><p>{copy.why}</p></>
}
function Workspace({ copy }) {
  const [layers,setLayers] = useState(2)
  const problem = {...LAYER_EXAMPLE,layers}
  return <>
    <p>{copy.explore}</p>
    <div className="array-controls"><label>{copy.layers}
      <select value={layers} onChange={(event)=>setLayers(Number(event.target.value))}>
        {[1,2,3,4].map((n)=><option key={n}>{n}</option>)}
      </select></label></div>
    <Diagram problem={problem} copy={copy}/><p role="status">{explain(problem,copy)}</p>
  </>
}
const lesson = { slug:'build-volume-in-layers', copy:COPY, Discover, Workspace, Diagram,
  guided:[{width:2,depth:2,layers:3},{width:3,depth:2,layers:3}], generate:volumePractice, answer:volume,
  label:(n,copy)=>`${n} ${copy.unit}`, choices:(p)=>distinctOptions(volume(p),p.width*p.depth,p.width+p.depth+p.layers),
  prompt:(_,copy)=>copy.prompt, hint:(_,copy)=>copy.hint, explain }
export default function VolumeLesson(props) {
  return <VisualChoiceLesson {...props} lesson={lesson}/>
}
