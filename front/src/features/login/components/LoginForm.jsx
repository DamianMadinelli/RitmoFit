import React from "react";
import AuthForm from "./AuthForm";

export default function LoginForm({
  onSubmit,
  loading,
  onError,
  hideHelperText,
}) {
  return (
    <AuthForm
      fields={[
        {
          name: "email",
          placeholder: "Correo electrónico",
          label: "Correo electrónico",
          keyboardType: "email-address",
          autoCapitalize: "none",
          autoComplete: "email",
          textContentType: "emailAddress",
        },
        {
          name: "password",
          placeholder: "Contraseña",
          label: "Contraseña",
          secureTextEntry: true,
          textContentType: "password",
          autoComplete: "password",
        },
      ]}
      validate={(values) => {
        const errors = {};
        if (!values.email || !values.email.trim()) {
          errors.email = "Ingresá tu correo";
        }
        if (!values.password) {
          errors.password = "Ingresá tu contraseña";
        }
        return Object.keys(errors).length ? errors : null;
      }}
      onSubmit={(values) => onSubmit(values.email.trim(), values.password)}
      submitTitle="Ingresar"
      loading={loading}
      onError={onError}
      hideHelperText={hideHelperText}
    />
  );
}
