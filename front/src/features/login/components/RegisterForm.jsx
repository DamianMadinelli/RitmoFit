import React from "react";
import AuthForm from "./AuthForm";

export default function RegisterForm({
  onSubmit,
  loading,
  onError,
  hideHelperText,
}) {
  return (
    <AuthForm
      fields={[
        {
          name: "name",
          placeholder: "Nombre completo",
          autoCapitalize: "words",
        },
        {
          name: "email",
          placeholder: "Email",
          keyboardType: "email-address",
          autoCapitalize: "none",
        },
        { name: "password", placeholder: "Contraseña", secureTextEntry: true },
      ]}
      validate={(values) => {
        const errs = {};
        if (!values.name || !values.name.trim())
          errs.name = "El nombre es obligatorio";
        if (!values.email || !values.email.match(/^[^@\s]+@[^@\s]+\.[^@\s]+$/))
          errs.email = "Email inválido";
        if (!values.password || values.password.length < 6)
          errs.password = "Mínimo 6 caracteres";
        return Object.keys(errs).length ? errs : null;
      }}
      onSubmit={(values) =>
        onSubmit(values.name.trim(), values.email.trim(), values.password)
      }
      submitTitle="Registrarme"
      loading={loading}
      onError={onError}
      hideHelperText={hideHelperText}
    />
  );
}
