import { useState } from 'react'
import toast from 'react-hot-toast'
import { UploadDataToCloudinary } from "../../backend/Cloudinary"
import { Product } from './Product'

const emptyForm = {
  product_name: "",
  product_description: "",
  product_category: "",
  product_img: "",
  product_price: "",
  product_quantity: "",
  product_code: "",
  product_weight: "",
  product_shelf_life: ""
}

const inputClass =
  "w-full rounded-md border border-[#D8BFA0] bg-white px-3 py-2.5 text-[#2B1810] placeholder:text-[#9A8472] focus:outline-none focus:ring-2 focus:ring-[#C9A25B]"
const labelClass = "mb-1 block text-sm font-medium text-[#2B1810]"

const Add_Products = () => {
  const [formData, setFormData] = useState(emptyForm)
  const [finalFormData, setFinalFormData] = useState({})

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()

    const isFormDetailsValid = Object.values(formData).some(
    (value) => String(value).trim() === ''
  );

  if (isFormDetailsValid) {
    toast.error("All product fields are required");
    return;
  }
    try{
        await Product(formData);

    toast.success("Product details added successfully!");

    setFinalFormData(formData);
    setFormData(emptyForm);
    }catch(error){
        console.error(error);
        toast.error(error?.message || "Something went wrong")
    }
  }

  async function handleImageUpload(e, type, key){
    try{
        let file = e.target.files[0];
        if(!file) return;
        let url = await UploadDataToCloudinary(type, file);
        if(type === "image" ){
            setFormData({
                ...formData,
                product_img: url
            })
            toast.success("Product image uploaded successfully!");
        }
    }catch(error){
        console.error(error);
    toast.error("Image upload failed!");
    }
  }

  console.log(formData)
  console.log(finalFormData)

  return (
    <section className="min-h-screen bg-[#F6EFE6] px-4 py-10">
      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-2xl rounded-lg bg-white p-6 shadow-sm md:p-10"
      >
        <h2 className="mb-1 text-3xl font-bold text-[#2B1810]">Add Product</h2>
        <p className="mb-8 text-sm text-[#5e4635]">
          Fill in the details to add a new chocolate to your store.
        </p>

        <div className="space-y-5">
          <div>
            <label className={labelClass} htmlFor="product_name">Product Name</label>
            <input
              id="product_name"
              type="text"
              name="product_name"
              value={formData.product_name}
              onChange={handleChange}
              placeholder="e.g. Hazelnut Truffle Box"
              className={inputClass}
              
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="product_description">Description</label>
            <textarea
              id="product_description"
              name="product_description"
              value={formData.product_description}
              onChange={handleChange}
              placeholder="Tell customers what makes this chocolate special"
              rows={4}
              className={inputClass}
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="product_category">Category</label>
              <select
                id="product_category"
                name="product_category"
                value={formData.product_category}
                onChange={handleChange}
                className={inputClass}
                
              >
                <option value="">Select a category</option>
                <option value="Truffles">Truffles</option>
                <option value="Bars">Bars</option>
                <option value="Gift Hampers">Gift Hampers</option>
                <option value="Corporate Gifting">Corporate Gifting</option>
              </select>
            </div>

            <div>
              <label className={labelClass} htmlFor="product_code">Product Code</label>
              <input
                id="product_code"
                type="text"
                name="product_code"
                value={formData.product_code}
                onChange={handleChange}
                placeholder="e.g. MM-001"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass} htmlFor="product_img">Image URL</label>
            <input
              id="product_img"
              type="file"
              accept="image/*"
              name="product_img"
              onChange={(e)=>handleImageUpload(e, "image")}
              placeholder="Paste the product image link"
              className={inputClass}
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="product_price">Price (₹)</label>
              <input
                id="product_price"
                type="number"
                name="product_price"
                value={formData.product_price}
                onChange={handleChange}
                placeholder="0"
                min="0"
                className={inputClass}
                
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="product_quantity">Stock Quantity</label>
              <input
                id="product_quantity"
                type="number"
                name="product_quantity"
                value={formData.product_quantity}
                onChange={handleChange}
                placeholder="0"
                min="0"
                className={inputClass}
                
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="product_weight">Weight (grams)</label>
              <input
                id="product_weight"
                type="number"
                name="product_weight"
                value={formData.product_weight}
                onChange={handleChange}
                placeholder="0"
                min="0"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="product_shelf_life">Shelf Life (days)</label>
              <input
                id="product_shelf_life"
                type="number"
                name="product_shelf_life"
                value={formData.product_shelf_life}
                onChange={handleChange}
                placeholder="0"
                min="0"
                className={inputClass}
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="mt-8 w-full rounded-md bg-[#C9A25B] px-6 py-3 font-semibold text-[#2B1810] transition hover:bg-[#B8913F] focus:outline-none focus:ring-2 focus:ring-[#2B1810]"
        >
          Add Product
        </button>
      </form>
    </section>
  )
}

export default Add_Products