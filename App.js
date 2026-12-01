import { useEffect, useState } from 'react';
import { View, Text, TextInput, Button, FlatList, Alert } from 'react-native';
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.EXPO_PUBLIC_DATABASE_URL);
const campo = { borderWidth: 1, borderRadius: 4, padding: 10, marginBottom: 10 };

export default function App() {
  const [nome, setNome] = useState('');
  const [preco, setPreco] = useState('');
  const [produtos, setProdutos] = useState([]);

  const erro = (e) => Alert.alert('Erro', e.message);

  const listar = async () =>
    setProdutos(await sql`SELECT * FROM produtos ORDER BY id DESC`);

  useEffect(() => { listar().catch(erro); }, []);

  const salvar = async () => {
    const valor = Number(preco.replace(',', '.'));
    if (!nome.trim() || !preco.trim() || isNaN(valor))
      return Alert.alert('Atenção', 'Preencha nome e preço válidos.');
    try {
      await sql`INSERT INTO produtos (nome, preco) VALUES (${nome.trim()}, ${valor})`;
      setNome('');
      setPreco('');
      await listar();
    } catch (e) { erro(e); }
  };

  const excluir = async (id) => {
    try {
      await sql`DELETE FROM produtos WHERE id = ${id}`;
      await listar();
    } catch (e) { erro(e); }
  };

  return (
    <View style={{ flex: 1, padding: 20, paddingTop: 60, backgroundColor: '#fff' }}>
      <TextInput style={campo} placeholder="Nome" value={nome} onChangeText={setNome} />
      <TextInput style={campo} placeholder="Preço" value={preco} onChangeText={setPreco} keyboardType="decimal-pad" />
      <Button title="Salvar" onPress={salvar} />

      <FlatList
        data={produtos}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 }}>
            <Text>{item.nome} - R$ {Number(item.preco).toFixed(2).replace('.', ',')}</Text>
            <Button title="Excluir" color="red" onPress={() => excluir(item.id)} />
          </View>
        )}
      />
    </View>
  );
}