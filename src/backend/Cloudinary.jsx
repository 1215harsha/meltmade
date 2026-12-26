const cloud_name = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const upload_preset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

console.log(cloud_name);
console.log(upload_preset);

export async function UploadDataToCloudinary(type, file){
    let resource_type= type ==="image"? "image": ""

    let formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", upload_preset);
    formData.append("folder", "melt-made");

    console.log(formData);
    
    try{
        let response = await fetch(`https://api.cloudinary.com/v1_1/${cloud_name}/${resource_type}/upload`, { method:"POST", body:formData})

        let data = await response.json();
        return data.secure_url;
    }catch(error){
        console.log("Something went wrong in cloudinary")
        throw error
    }
}