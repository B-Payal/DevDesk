const CHUNK_SIZE=1000
const CHUNK_OVERLAP=150

export const  chunkText=(text: string): string[] =>{
    const cleanedText=text.replace("/\r\n/g" , "\n");
    if(!cleanedText) return [];
    const chunks :string[] = [];
    let start=0
    while(start<cleanedText.length){
        let end=Math.min(start+CHUNK_SIZE , cleanedText.length)
        if(end<cleanedText.length){
            const boundary = cleanedText.lastIndexOf("\n\n" , end)
            if(boundary>start+CHUNK_SIZE*0.5){
                end=boundary
            }
        }
        const chunk = cleanedText.slice(start,end).trim();
        if(chunk){
            chunks.push(chunk);
        }
        if(end>=cleanedText.length) break;
        
        start=Math.max(end-CHUNK_OVERLAP , start+1);
    

    }
    return chunks;
}

