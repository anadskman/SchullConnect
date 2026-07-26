import { supabase } from "./supabase.js";


// Create account

export async function signUp(email, password) {

    const { data, error } = await supabase.auth.signUp({

        email,

        password

    });


    if(error){

        console.error(error);

        alert(error.message);

        return null;

    }


    return data;

}



// Login

export async function login(email, password) {


    const { data, error } = await supabase.auth.signInWithPassword({

        email,

        password

    });


    if(error){

        console.error(error);

        alert(error.message);

        return null;

    }


    return data;

}



// Logout

export async function logout(){


    const { error } =
    await supabase.auth.signOut();


    if(error){

        console.error(error);

        return false;

    }


    window.location.reload();


}



// Get current user

export async function getUser(){


    const {
        data:{user}

    } = await supabase.auth.getUser();


    return user;

}