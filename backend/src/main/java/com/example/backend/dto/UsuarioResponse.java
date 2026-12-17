package com.example.backend.dto;

import com.example.backend.model.entity.Usuario;

/** Datos del usuario que se envían al frontend. Nunca incluye la contraseña. */
public record UsuarioResponse(
        Integer idUsuario,
        String nombreUsuario,
        String nombres,
        String apellidos,
        String correo,
        String rol) {

    public static UsuarioResponse desde(Usuario usuario) {
        return new UsuarioResponse(
                usuario.getIdUsuario(),
                usuario.getNombreUsuario(),
                usuario.getNombres(),
                usuario.getApellidos(),
                usuario.getCorreo(),
                usuario.getRol());
    }
}
