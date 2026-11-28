const enc=new TextEncoder();
export function crc32(data){let c=0xffffffff;for(const b of data){c^=b;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^0xffffffff)>>>0}
export function makeZip(files){
 const parts=[],central=[];let offset=0;
 const h=(n)=>{const b=new Uint8Array(n),d=new DataView(b.buffer);return {b,u16:(p,v)=>d.setUint16(p,v,true),u32:(p,v)=>d.setUint32(p,v,true)}};
 const names=new Set();
 for(const [path,value] of Object.entries(files)){
  if(!path||path.startsWith("/")||path.split("/").includes("..")||path.includes("\\")||names.has(path))throw Error("Invalid ZIP path");names.add(path);
  const name=enc.encode(path),data=typeof value==="string"?enc.encode(value):new Uint8Array(value),crc=crc32(data);
  if(name.length>65535||data.length>0xffffffff)throw Error("ZIP entry too large");
  const a=h(30);a.u32(0,0x04034b50);a.u16(4,20);a.u16(6,0x800);a.u16(12,33);a.u32(14,crc);a.u32(18,data.length);a.u32(22,data.length);a.u16(26,name.length);
  parts.push(a.b,name,data);
  const b=h(46);b.u32(0,0x02014b50);b.u16(4,20);b.u16(6,20);b.u16(8,0x800);b.u16(14,33);b.u32(16,crc);b.u32(20,data.length);b.u32(24,data.length);b.u16(28,name.length);b.u32(42,offset);
  central.push(b.b,name);offset+=a.b.length+name.length+data.length;
 }
 const size=central.reduce((n,b)=>n+b.length,0),count=names.size;if(count>65535||offset+size>0xffffffff)throw Error("ZIP too large");
 const end=h(22);end.u32(0,0x06054b50);end.u16(8,count);end.u16(10,count);end.u32(12,size);end.u32(16,offset);
 const output=new Uint8Array(offset+size+22);let p=0;for(const b of [...parts,...central,end.b]){output.set(b,p);p+=b.length}return output;
}
