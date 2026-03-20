

import { useState, useRef, useEffect } from "react";
import { View, TextInput, Text, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, Animated } from "react-native";

export default function App() {
  const [cep, setCep] = useState("");
  const [endereco, setEndereco] = useState(null);
  const [erro, setErro] = useState("");

  const fadeResultado = useRef(new Animated.Value(0)).current;
  const fadeErro = useRef(new Animated.Value(0)).current;

  function formatCep(text) {
    let cleaned = text.replace(/\D/g, "");
    if (cleaned.length > 8) cleaned = cleaned.slice(0, 8);
    if (cleaned.length > 5) cleaned = cleaned.slice(0, 5) + "-" + cleaned.slice(5);
    return cleaned;
  }

  const buscarCep = async () => {
    setErro("");
    setEndereco(null);
    fadeResultado.setValue(0);
    fadeErro.setValue(0);

    const cepSemMascara = cep.replace(/\D/g, "");
    if (cepSemMascara.length !== 8) {
      setErro("Digite um CEP válido com 8 números");
      Animated.timing(fadeErro, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
      return;
    }

    try {
      const response = await fetch("http://localhost:3000/cep", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cep: cepSemMascara }),
      });

      if (!response.ok) throw new Error("CEP inválido");

      const data = await response.json();
      setEndereco(data);

      Animated.timing(fadeResultado, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();

    } catch (err) {
      setErro("CEP não encontrado!");
      Animated.timing(fadeErro, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
      console.error(err.message);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.container}
    >
      <Text style={styles.title}>Buscar CEP</Text>

      <TextInput
        placeholder="Digite o CEP"
        placeholderTextColor="#aaa"
        value={cep}
        onChangeText={(text) => setCep(formatCep(text))}
        style={styles.input}
        keyboardType="numeric"
        maxLength={9}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={buscarCep}
        activeOpacity={0.7}
      >
        <Text style={styles.buttonText}>Buscar</Text>
      </TouchableOpacity>

      {erro !== "" && (
        <Animated.View style={[styles.erroContainer, { opacity: fadeErro }]}>
          <Text style={styles.erro}>{erro}</Text>
        </Animated.View>
      )}

      {endereco && (
        <Animated.View style={[styles.enderecoContainer, { opacity: fadeResultado }]}>
          <Text style={styles.label}>Rua: <Text style={styles.value}>{endereco.logradouro}</Text></Text>
          <Text style={styles.label}>Bairro: <Text style={styles.value}>{endereco.bairro}</Text></Text>
          <Text style={styles.label}>Cidade: <Text style={styles.value}>{endereco.localidade}</Text></Text>
          <Text style={styles.label}>Estado: <Text style={styles.value}>{endereco.uf}</Text></Text>
        </Animated.View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#222", alignItems: "center", padding: 20 },
  title: { fontSize: 28, color: "#fff", marginBottom: 40, fontWeight: "bold" },
  input: {
    width: "80%",
    borderWidth: 1,
    borderColor: "#555",
    borderRadius: 8,
    padding: 12,
    color: "#fff",
    marginBottom: 20,
    backgroundColor: "#333",
    fontSize: 16,
  },
  button: {
    width: "50%",
    paddingVertical: 12,
    backgroundColor: "#e53935",
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 20,
  },
  buttonText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  
  erroContainer: {
    borderWidth: 2,
    borderColor: "#e53935",
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
    width: "80%",
    backgroundColor: "#333",
    alignItems: "center",
  },
  erro: { color: "#fff", fontSize: 18, fontWeight: "bold", textAlign: "center" },

  enderecoContainer: {
    width: "80%",
    padding: 15,
    backgroundColor: "#333",
    borderRadius: 8,
  },
  label: { color: "#fff", fontSize: 16, marginBottom: 6 },
  value: { fontWeight: "bold" },
});

