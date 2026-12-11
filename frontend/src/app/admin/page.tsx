'use client';

import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import {
  Alert,
  AppBar,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Toolbar,
  Typography,
} from '@mui/material';
import Link from 'next/link';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  createProduct,
  deleteProduct,
  fetchProducts,
  Product,
  ProductInput,
  updateProduct,
} from '@/lib/api';
import { formatCurrency } from '@/lib/money';

type ProductFormState = {
  name: string;
  description: string;
  price: string;
  stock: string;
};

const EMPTY_FORM: ProductFormState = {
  name: '',
  description: '',
  price: '',
  stock: '',
};

export default function AdminPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const loadProducts = useCallback(async () => {
    setIsLoading(true);

    try {
      const result = await fetchProducts();
      setProducts(result.products);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Não foi possível carregar os produtos.',
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const updateFormField = (field: keyof ProductFormState, value: string) => {
    setForm((currentForm) => ({ ...currentForm, [field]: value }));
  };

  const startEditing = (product: Product) => {
    setSelectedProductId(product.id);
    setForm({
      name: product.name,
      description: product.description,
      price: product.price,
      stock: String(product.stock),
    });
    setErrorMessage('');
    setSuccessMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setSelectedProductId('');
    setForm(EMPTY_FORM);
  };

  const submitForm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const stock = Number(form.stock);
    if (!Number.isSafeInteger(stock) || stock < 0) {
      setErrorMessage('O estoque deve ser um número inteiro igual ou maior que zero.');
      return;
    }

    const productInput: ProductInput = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: form.price,
      stock,
    };

    setIsSaving(true);

    try {
      if (selectedProductId) {
        await updateProduct(selectedProductId, productInput);
        setSuccessMessage('Produto atualizado com sucesso.');
      } else {
        await createProduct(productInput);
        setSuccessMessage('Produto cadastrado com sucesso.');
      }

      resetForm();
      await loadProducts();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Não foi possível salvar o produto.',
      );
    } finally {
      setIsSaving(false);
    }
  };

  const removeProduct = async (product: Product) => {
    const confirmed = window.confirm(
      `Deseja remover "${product.name}" do catálogo?`,
    );

    if (!confirmed) {
      return;
    }

    setErrorMessage('');
    setSuccessMessage('');

    try {
      await deleteProduct(product.id);
      if (selectedProductId === product.id) {
        resetForm();
      }
      setSuccessMessage('Produto removido do catálogo.');
      await loadProducts();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Não foi possível remover o produto.',
      );
    }
  };

  return (
    <>
      <AppBar
        position="sticky"
        color="transparent"
        elevation={0}
        sx={{
          backdropFilter: 'blur(16px)',
          backgroundColor: 'rgba(245, 247, 243, 0.9)',
          borderBottom: '1px solid rgba(32, 77, 52, 0.08)',
        }}
      >
        <Toolbar disableGutters>
          <Container
            maxWidth="xl"
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              minHeight: 72,
            }}
          >
            <Typography fontWeight={850} color="primary.dark">
              Administração de produtos
            </Typography>
            <Button
              component={Link}
              href="/"
              startIcon={<ArrowBackIcon />}
            >
              Voltar ao mercado
            </Button>
          </Container>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: { xs: 3, md: 5 } }}>
        <Stack spacing={3}>
          <Box>
            <Typography variant="h2" fontSize={{ xs: '2rem', md: '2.6rem' }}>
              Catálogo
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 0.75 }}>
              Cadastre produtos e mantenha preços e estoque atualizados.
            </Typography>
          </Box>

          <Alert severity="warning">
            Área sem autenticação, destinada apenas a desenvolvimento local.
          </Alert>
          {errorMessage && (
            <Alert severity="error" onClose={() => setErrorMessage('')}>
              {errorMessage}
            </Alert>
          )}
          {successMessage && (
            <Alert severity="success" onClose={() => setSuccessMessage('')}>
              {successMessage}
            </Alert>
          )}

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: 'minmax(300px, 0.75fr) 1.5fr' },
              gap: 3,
              alignItems: 'start',
            }}
          >
            <Card variant="outlined" sx={{ borderColor: 'rgba(32, 77, 52, 0.12)' }}>
              <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
                <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2.5 }}>
                  {selectedProductId ? (
                    <EditOutlinedIcon color="primary" />
                  ) : (
                    <AddOutlinedIcon color="primary" />
                  )}
                  <Typography variant="h5" fontSize="1.25rem">
                    {selectedProductId ? 'Editar produto' : 'Novo produto'}
                  </Typography>
                </Stack>

                <Box component="form" onSubmit={submitForm}>
                  <Stack spacing={2}>
                    <TextField
                      required
                      fullWidth
                      label="Nome"
                      value={form.name}
                      onChange={(event) =>
                        updateFormField('name', event.target.value)
                      }
                      inputProps={{ maxLength: 120 }}
                    />
                    <TextField
                      fullWidth
                      label="Descrição"
                      value={form.description}
                      onChange={(event) =>
                        updateFormField('description', event.target.value)
                      }
                      inputProps={{ maxLength: 500 }}
                      multiline
                      minRows={2}
                    />
                    <TextField
                      required
                      fullWidth
                      label="Preço (R$)"
                      type="number"
                      value={form.price}
                      onChange={(event) =>
                        updateFormField('price', event.target.value)
                      }
                      inputProps={{ min: 0, step: '0.01' }}
                    />
                    <TextField
                      required
                      fullWidth
                      label="Estoque"
                      type="number"
                      value={form.stock}
                      onChange={(event) =>
                        updateFormField('stock', event.target.value)
                      }
                      inputProps={{ min: 0, step: 1 }}
                    />
                    <Stack direction="row" spacing={1}>
                      <Button
                        fullWidth
                        type="submit"
                        variant="contained"
                        disabled={isSaving}
                      >
                        {isSaving ? (
                          <CircularProgress size={22} color="inherit" />
                        ) : selectedProductId ? (
                          'Salvar alterações'
                        ) : (
                          'Cadastrar produto'
                        )}
                      </Button>
                      {selectedProductId && (
                        <Button onClick={resetForm} disabled={isSaving}>
                          Cancelar
                        </Button>
                      )}
                    </Stack>
                  </Stack>
                </Box>
              </CardContent>
            </Card>

            <Paper
              variant="outlined"
              sx={{
                overflow: 'hidden',
                borderColor: 'rgba(32, 77, 52, 0.12)',
              }}
            >
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                alignItems={{ sm: 'center' }}
                justifyContent="space-between"
                gap={1}
                sx={{ p: 2.5 }}
              >
                <Box>
                  <Typography variant="h5" fontSize="1.25rem">
                    Produtos cadastrados
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {products.length} produtos no catálogo
                  </Typography>
                </Box>
                {isLoading && <CircularProgress size={22} />}
              </Stack>

              <TableContainer>
                <Table size="small" aria-label="Produtos cadastrados">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'background.default' }}>
                      <TableCell>Produto</TableCell>
                      <TableCell align="right">Preço</TableCell>
                      <TableCell align="right">Estoque</TableCell>
                      <TableCell align="right">Ações</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {products.map((product) => (
                      <TableRow key={product.id} hover>
                        <TableCell>
                          <Typography fontWeight={650}>{product.name}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {product.description || 'Sem descrição'}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          {formatCurrency(product.price)}
                        </TableCell>
                        <TableCell align="right">{product.stock}</TableCell>
                        <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                          <IconButton
                            aria-label={`Editar ${product.name}`}
                            color="primary"
                            onClick={() => startEditing(product)}
                          >
                            <EditOutlinedIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            aria-label={`Excluir ${product.name}`}
                            color="error"
                            onClick={() => void removeProduct(product)}
                          >
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                    {!isLoading && products.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={4} align="center" sx={{ py: 5 }}>
                          Nenhum produto cadastrado.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Box>
        </Stack>
      </Container>
    </>
  );
}
