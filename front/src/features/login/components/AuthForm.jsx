import React, { useState } from "react";
import { View, StyleSheet } from "react-native";
import { TextInput, Button, HelperText } from "react-native-paper";

export default function AuthForm({
  fields,
  initialValues = {},
  validate,
  onSubmit,
  submitTitle = "Enviar",
  loading,
  onError,
  hideHelperText = false,
}) {
  const [values, setValues] = useState(() => {
    const base = {};
    fields.forEach((f) => (base[f.name] = initialValues[f.name] || ""));
    return base;
  });
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (name, v) => setValues((s) => ({ ...s, [name]: v }));

  const clearFieldError = (name) => {
    setFieldErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const handleFieldChange = (name, v) => {
    clearFieldError(name);
    handleChange(name, v);
  };

  const emitError = (message) => {
    if (onError) {
      onError(message);
    } else {
      setError(message);
    }
  };

  const submit = async () => {
    emitError(null);
    setFieldErrors({});
    if (validate) {
      const v = validate(values);
      if (v) {
        setFieldErrors(v);
        const first = Object.values(v).find(Boolean);
        if (first) {
          emitError(first);
        }
        return;
      }
    }
    try {
      await onSubmit(values);
    } catch (e) {
      emitError(e?.message || "Error");
    }
  };

  return (
    <View style={styles.container}>
      {!!error && !hideHelperText && (
        <HelperText type="error" visible={!!error} style={styles.helper}>
          {error}
        </HelperText>
      )}
      {fields.map((f) => (
        <TextInput
          key={f.name}
          mode="outlined"
          label={f.label || f.placeholder}
          placeholder={f.placeholder}
          value={values[f.name]}
          onChangeText={(t) => handleFieldChange(f.name, t)}
          secureTextEntry={f.secureTextEntry}
          keyboardType={f.keyboardType}
          autoCapitalize={f.autoCapitalize}
          textContentType={f.textContentType}
          autoComplete={f.autoComplete}
          style={styles.input}
          outlineStyle={styles.inputOutline}
          error={!!fieldErrors[f.name]}
          right={f.secureTextEntry ? <TextInput.Icon icon="lock" /> : undefined}
        />
      ))}
      <Button
        mode="contained"
        onPress={submit}
        loading={loading}
        disabled={loading}
        style={styles.button}
        contentStyle={styles.buttonContent}
        labelStyle={styles.buttonLabel}
      >
        {submitTitle}
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  input: {
    backgroundColor: "transparent",
  },
  inputOutline: {
    borderRadius: 12,
  },
  helper: {
    marginBottom: -8,
  },
  button: {
    marginTop: 4,
    borderRadius: 12,
    overflow: "hidden",
  },
  buttonContent: {
    paddingVertical: 10,
  },
  buttonLabel: {
    fontSize: 16,
    fontWeight: "500",
  },
});
