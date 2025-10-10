'use client'
import Link from "next/link";
import React, { useState } from 'react';



export default function Home() {

   const [result, setResult] = useState("");
   const [loading, setLoading] = useState(false);
   const [error, setError] = useState(null);


   const [formData, setFormData] = useState({
       destination: "",
       budget : "",
       travelDates: "",
       travelCompanions: "",
       activities: "",
   })

  const handleChange = (e) => {
      const {name,value} = e.target;
      setFormData((prevData) => ({
         ...prevData,
         [name] : value,
      }));

  } 

  const handleSubmit = async (e) => {
   e.preventDefault();
    setLoading(true);
    setError(null);
    setResult("");

   
   
   
   try{
      const res = await fetch("http://localhost:3005/api/generate",{
         method: "POST",
         headers: {
            "Content-Type": "application/json",
         },
         body: JSON.stringify(formData),
         
         
      });
      if(!res.ok){
         throw new Error("Failed to fetch recommendations");
      }
      const data = await res.json()
      setResult(data.result);
   }
   catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
   
   
}





  return (
      <div className="min-h-screen w-full bg-gradient-to-b from-sky-50 to-white">
         <header className="pt-10 pb-6 text-center">
            <h1 className="font-bold text-3xl tracking-tight text-gray-700">
              Explore the world with us 🌎
            </h1>
            <h3 className="text-grey-600 mt-4">Tell us what you like and we’ll plan the perfect trip.</h3>
          </header>  
        
          <main className="px-4">
              <div className="mx-auto w-full max-w-3xl w">
                  <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm md:p-8">
                      <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-semibold text-gray-900">
                          Trip Preferences
                        </h2>
                      </div>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-5 md:grid-cols-2">
                       <div className="col-span-1 md:col-span-2">
                           <label className="mb-1 text-md font-medium block text-gray-700">
                              Your country of destination
                           </label>
                           <input type="text"
                              name="destination"
                              placeholder="e.g., Greece"
                              value={formData.destination}
                              onChange={handleChange}
                              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2
                                         text-gray-900 placeholder:text-gray-400 focus:border-sky-500
                                         focus:outline-none focus:ring-2 focus:ring-sky-200 ">
                           </input>
                       </div>
                       <div className="">
                           <label className="mb-1 text-md font-medium block text-gray-700">
                              What's your budget?
                           </label>
                           <input type="text"
                              name="budget"
                              value={formData.budget}
                              onChange={handleChange}
                              placeholder="e.g., 1500$"
                              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2
                                         text-gray-900 placeholder:text-gray-400 focus:border-sky-500
                                         focus:outline-none focus:ring-2 focus:ring-sky-200 ">
                           </input>
                       </div>
                       <div className="">
                           <label className="mb-1 text-md font-medium block text-gray-700">
                              When do you want to travel?
                           </label>
                           <input type="text"
                              name="travelDates"
                              value={formData.travelDates}
                              onChange={handleChange}
                              placeholder="e.g., May 2026 or 12-19 Aug"
                              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2
                                         text-gray-900 placeholder:text-gray-400 focus:border-sky-500
                                         focus:outline-none focus:ring-2 focus:ring-sky-200 ">
                           </input>
                       </div>
                       <div className="">
                           <label className="mb-1 text-md font-medium block text-gray-700">
                              Who are you planning to travel with?
                           </label>
                           <input type="text"
                              name="travelCompanions"
                              value={formData.travelCompanions}
                              onChange={handleChange}
                              placeholder="e.g., Solo / Partner / Family / Friends"
                              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2
                                         text-gray-900 placeholder:text-gray-400 focus:border-sky-500
                                         focus:outline-none focus:ring-2 focus:ring-sky-200 ">
                           </input>
                       </div>
                       <div className="">
                           <label className="mb-1 text-md font-medium block text-gray-700">
                              Select the activities you are interested in
                           </label>
                           <input type="text"
                              name="activities"
                              value={formData.activities}
                              onChange={handleChange}
                              placeholder="e.g., Beaches, Museums, Hiking, Nightlife"
                              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2
                                         text-gray-900 placeholder:text-gray-400 focus:border-sky-500
                                         focus:outline-none focus:ring-2 focus:ring-sky-200 ">
                           </input>
                       </div>
                       <div className="md:col-span-2">
                          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-end">
                            <p className="text-sm text-gray-500 md:mr-3">
                              We'll tailor 3 recommendations based on your preferences.
                            </p>
                            <button type="submit" className="w-full rounded-full bg-sky-600 px-5 py-2.5 text-white shadow-sm hover:bg-sky-700 active:bg-sky-800 md:w-auto">
                              Submit 
                            </button>

                          </div>
                       </div>
                       
                    </form> 
                        {loading && <p>Generating your recommendations…</p>}
                        {error && <p className="text-red-500">{error}</p>}
                        {result && (
                           <div className="mt-6 p-4 rounded-lg bg-gray-50 border">
                              <h3 className="font-semibold mb-2">Recommended Place:</h3>

                              <div className="mb-4">
                                 <div className="text-lg font-medium">{result.place?.name}</div>
                                 {result.place?.why_it_matches && (
                                 <p className="text-sm text-gray-600">{result.place.why_it_matches}</p>
                                 )}
                              </div>

                              <h4 className="font-semibold mb-2">Hotels</h4>
                              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                                 
                                 {Array.isArray(result.hotels) && result.hotels.map((h, i) => (
                                 <a
                                    key={i}
                                    href={h.booking_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block overflow-hidden rounded-xl border bg-white hover:shadow-md transition"
                                 >
                                    {h.image_url && (
                                       <img
                                       src={h.image_url}
                                       alt={h.name}
                                       className="h-48 w-full object-cover"
                                       loading="lazy"
                                       />
                                    )}
                                    <div className="p-3">
                                       <div className="font-medium">{h.name}</div>
                                       <div className="text-sm text-sky-700">View on Booking ↗</div>
                                    </div>
                                 </a>
                                 ))}
                                 
                              </div>

                              <h4 className="font-semibold mt-6 mb-2">Activities</h4>
                              <ul className="list-disc pl-5 space-y-1">
                                 {Array.isArray(result.activities) && result.activities.map((a, i) => (
                                 <li key={i}>
                                    <strong>{a.title}</strong> — {a.description}
                                 </li>
                                 ))}
                              </ul>
                           </div>
                           )}
                  </div>
              </div>
          </main>  
            
    </div>
  );
}
