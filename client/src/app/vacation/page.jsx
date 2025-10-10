'use client'
import React, { useState } from 'react';

export default function InputForm(){
  
    const [queryDescription, setQueryDescription] = useState("")
    const [newQuery, setnewQuery] = useState("")



 const onSubmit = async (e) =>{
   e.preventDefault();
   
   const newQuery = await generateQuery();
   setnewQuery(newQuery);
   console.log("returned from server: ", newQuery)
 }

 function callOpenAIAPI(){
     console.log("Calling OpenAI API...");
 }

const generateQuery = async () => {
    const response = await fetch("http://localhost:3005/generate",{
        method : "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({queryDescription: queryDescription}),
    });

    const data = await response.json();
    return data.response.trim();
};

 return (
      <div className="container max-w-5xl"> 
          <h3>Enter your preferences about your holidays and we will come up
          with the best options for you!</h3>
          <form onSubmit={onSubmit} className="flex flex-col items-center justify-center space-y-4">
              <input 
               type="text"
               name="NumberOfDays"
               required
               placeholder="Number of Days"
               className=""
               />
               <button onClick={callOpenAIAPI} type="Submit" className="text-white bg-gradient-to-br from-green-400 to-blue-600
                       hover:bg-gradient-to-bl focus:ring-4 focus:outline-none
                       focus:ring-green-200 dark:focus:ring-green-800 font-medium
                       rounded-lg text-sm px-5 py-2.5 text-center me-2 mb-2"><span>Submit</span></button>
                <div className='flex flex-col '>
                    <pre className='whitespace-normal break-words p-2 border-4'>{newQuery}</pre>
                </div>    
          </form>
          
      </div>
 );

}

