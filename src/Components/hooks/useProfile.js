import { useEffect, useState } from "react"
import useUser from "./useUser"
import axios from "axios"


export const useProfile = () =>{
    const currentUser = useUser()
const [user, setUser]= useState(null)

console.log({currentUser})

const getUser =()=>{
axios.get(`http://localhost:3000/get-user/${currentUser?.user?.user?._id}`).then((res)=>{
    setUser(res?.data?.user)
}).catch((err)=>{console.log(err)})

}

useEffect(()=>{
currentUser?.user?.user?._id && getUser()
}, [currentUser])


return {user, getUser}
}