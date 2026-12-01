import { PDFParse } from 'pdf-parse';

export const extractPDFdata=async (buffer:Buffer)=>{
    const data = new PDFParse({data:buffer});
    try{
    const result = await data.getText();
    return {text: result.text, totalPages:result.total}
    }catch(err){
        console.log(err);
       return { text: '', totalPages: 0 }

    }finally{
        await data.destroy();
    }
}
