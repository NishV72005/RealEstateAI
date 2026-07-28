import { useState, useEffect } from "react"
import axios from "axios"

export default function Predictor(){

 const [price,setPrice] = useState(null)

 const [form,setForm] = useState({
   area:"",
   location:"",
   bhk:"",
   bath:"",
   balcony:"",
   parking:"",
   furnishing:"",
   property_type:"",
   age:""
 })

 const [options,setOptions] = useState({
   location:[],
   furnishing:[],
   property_type:[]
 })

 useEffect(()=>{
   axios.get("http://localhost:5000/properties")
   .then(res=>{
     setOptions({
       location: res.data.filterOptions.location,
       furnishing: res.data.filterOptions.furnishing,
       property_type: res.data.filterOptions.property_type
     })
   })
 },[])

 const change = (e)=>{
   setForm({...form,[e.target.name]:e.target.value})
 }

 const predict = async ()=>{
   const res = await axios.post(
     "http://localhost:5000/predict",
     form
   )
   setPrice(res.data.predicted_price)
 }

 return (

 <div className="p-10 text-white">

   <h1 className="text-4xl mb-8">
     Best Property Rate Decider
   </h1>

   <div className="grid grid-cols-3 gap-6">

     <input name="area" placeholder="Area"
       className="input" onChange={change}/>

     <select name="location" className="input" onChange={change}>
       <option>Location</option>
       {options.location.map(l=>
         <option key={l}>{l}</option>
       )}
     </select>

     <input name="bhk" placeholder="BHK"
       className="input" onChange={change}/>

     <input name="bath" placeholder="Bath"
       className="input" onChange={change}/>

     <input name="balcony" placeholder="Balcony"
       className="input" onChange={change}/>

     <input name="parking" placeholder="Parking"
       className="input" onChange={change}/>

     <select name="furnishing" className="input" onChange={change}>
       <option>Furnishing</option>
       {options.furnishing.map(f=>
         <option key={f}>{f}</option>
       )}
     </select>

     <select name="property_type" className="input" onChange={change}>
       <option>Property Type</option>
       {options.property_type.map(p=>
         <option key={p}>{p}</option>
       )}
     </select>

     <input name="age" placeholder="Age"
       className="input" onChange={change}/>

   </div>

   <button onClick={predict}
     className="mt-6 bg-white text-black px-6 py-2">
     Predict
   </button>

   {price &&
     <h2 className="mt-6 text-2xl">
       Predicted Price: ₹ {price}
     </h2>
   }

 </div>
 )
}