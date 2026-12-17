package com.example.backend.model.service;

import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.backend.model.entity.Usuario;
import com.example.backend.model.repository.UsuarioRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional(readOnly = true)
    public Optional<Usuario> autenticar(String nombreUsuario, String password) {
        return usuarioRepository.findByNombreUsuario(nombreUsuario)
                .filter(usuario -> passwordEncoder.matches(password, usuario.getContraseña()));
    }

    @Override
    @Transactional
    public boolean cambiarPassword(String nombreUsuario, String passwordActual, String passwordNueva) {
        Optional<Usuario> encontrado = autenticar(nombreUsuario, passwordActual);
        if (encontrado.isEmpty()) {
            return false;
        }
        Usuario usuario = encontrado.get();
        usuario.setContraseña(passwordEncoder.encode(passwordNueva));
        usuarioRepository.save(usuario);
        return true;
    }
}
