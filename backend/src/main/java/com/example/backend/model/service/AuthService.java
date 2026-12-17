package com.example.backend.model.service;

import java.util.Optional;

import com.example.backend.model.entity.Usuario;

public interface AuthService {

    /** Devuelve el usuario si las credenciales son correctas. */
    Optional<Usuario> autenticar(String nombreUsuario, String password);

    /** Devuelve false si el usuario o la contraseña actual no son correctos. */
    boolean cambiarPassword(String nombreUsuario, String passwordActual, String passwordNueva);
}
