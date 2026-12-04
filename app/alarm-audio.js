// A soft pulsing tone or a looping custom file, stopped only by the selected policy.
export class ContinuousAlarm{
 constructor(){this.nodes=null;this.completed=null;}
 sync(active,context,enabled,volume=.5,settings={}){if(!active||!enabled||!context||volume<=0||settings.enabled===false){this.stop();if(!active)this.completed=null;return;}const key=settings.key||'default';if(this.nodes&&this.nodes.key!==key)this.stop();if(this.nodes||this.completed===key&&settings.repeat===false)return;
  const gain=context.createGain();gain.gain.value=.12*Math.min(1,volume);gain.connect(context.destination);
  if(settings.buffer&&context.createBufferSource){const source=context.createBufferSource();source.buffer=settings.buffer;source.loop=settings.repeat!==false;source.connect(gain);source.start();const nodes=this.nodes={source,gain,key};source.onended=()=>{if(this.nodes!==nodes)return;this.completed=key;this.stop();};return;}
  const tone=context.createOscillator(),lfo=context.createOscillator(),pulse=context.createGain();tone.type=settings.wave||'sine';tone.frequency.value=settings.notes?.[0]||660;lfo.type='sine';lfo.frequency.value=1.4;pulse.gain.value=.06;lfo.connect(pulse);pulse.connect(gain.gain);tone.connect(gain);tone.start();lfo.start();this.nodes={tone,lfo,pulse,gain,key};
  if(settings.repeat===false){const nodes=this.nodes;setTimeout(()=>{if(this.nodes!==nodes)return;this.completed=key;this.stop();},1800);}
 }
 stop(){if(!this.nodes)return;const nodes=this.nodes;this.nodes=null;for(const [key,node]of Object.entries(nodes)){if(key==='key')continue;try{node.stop?.();node.disconnect?.();}catch{}}}
}
