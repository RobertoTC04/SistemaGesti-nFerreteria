package com.example.backend.model.service;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.example.backend.model.entity.Usuario;
import com.example.backend.model.repository.UsuarioRepository;

class AuthServiceImplTests {

    private final PasswordEncoder encoder = new BCryptPasswordEncoder();
    private final UsuarioRepository repository = mock(UsuarioRepository.class);
    private final AuthService service = new AuthServiceImpl(repository, encoder);
    private Usuario usuario;

    @BeforeEach
    void preparar() {
        usuario = new Usuario();
        usuario.setNombreUsuario("Vendedor");
        usuario.setContraseña(encoder.encode("claveActual"));
        when(repository.findByNombreUsuario("Vendedor")).thenReturn(Optional.of(usuario));
    }

    @Test
    void aceptaCredencialesCorrectas() {
        assertTrue(service.autenticar("Vendedor", "claveActual").isPresent());
    }

    @Test
    void rechazaContrasenaOUsuarioIncorrectos() {
        assertTrue(service.autenticar("Vendedor", "otra").isEmpty());
        assertTrue(service.autenticar("Desconocido", "claveActual").isEmpty());
    }

    @Test
    void cambiaLaContrasenaSoloSiLaActualEsCorrecta() {
        assertFalse(service.cambiarPassword("Vendedor", "otra", "claveNueva"));
        assertTrue(service.cambiarPassword("Vendedor", "claveActual", "claveNueva"));
        assertTrue(encoder.matches("claveNueva", usuario.getContraseña()));
    }
}
