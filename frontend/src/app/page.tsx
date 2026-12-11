'use client';

import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import LocalGroceryStoreOutlinedIcon from '@mui/icons-material/LocalGroceryStoreOutlined';
import SearchIcon from '@mui/icons-material/Search';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import {
  Alert,
  AppBar,
  Box,
  Button,
  CircularProgress,
  Container,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Toolbar,
  Typography,
} from '@mui/material';
import Link from 'next/link';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { CartPanel } from '@/components/CartPanel';
import { ProductCard } from '@/components/ProductCard';
import { PurchaseHistory } from '@/components/PurchaseHistory';
import { usePersistentCart } from '@/hooks/usePersistentCart';
import {
  fetchProducts,
  fetchPurchases,
  Product,
  Purchase,
  submitPurchase,
} from '@/lib/api';
import { formatCurrency } from '@/lib/money';

export default function HomePage() {
  const cart = usePersistentCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const loadProducts = useCallback(async () => {
    setIsLoadingProducts(true);

    try {
      const result = await fetchProducts(search);
      setProducts(result.products);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Não foi possível carregar os produtos.',
      );
    } finally {
      setIsLoadingProducts(false);
    }
  }, [search, refreshKey]);

  const loadPurchases = useCallback(async () => {
    setIsLoadingHistory(true);

    try {
      const result = await fetchPurchases();
      setPurchases(result.purchases);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Não foi possível carregar o histórico.',
      );
    } finally {
      setIsLoadingHistory(false);
    }
  }, [refreshKey]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    void loadPurchases();
  }, [loadPurchases]);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSearch(searchInput.trim());
  };

  const addToCart = (product: Product) => {
    setErrorMessage('');
    setSuccessMessage('');
    const error = cart.addProduct(product);

    if (error) {
      setErrorMessage(error);
      return;
    }

    setSuccessMessage(`${product.name} adicionado ao carrinho.`);
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    setErrorMessage('');
    const error = cart.updateQuantity(productId, quantity);
    if (error) {
      setErrorMessage(error);
    }
  };

  const checkout = async () => {
    if (!cart.isReady || cart.items.length === 0) {
      return;
    }

    setIsCheckingOut(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const result = await submitPurchase(
        cart.items.map(({ productId, quantity }) => ({ productId, quantity })),
      );

      cart.clearCart();
      setSuccessMessage(
        `Compra realizada! Total confirmado: ${formatCurrency(result.purchase.total)}.`,
      );
      setRefreshKey((currentKey) => currentKey + 1);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Não foi possível finalizar a compra.',
      );
      setRefreshKey((currentKey) => currentKey + 1);
    } finally {
      setIsCheckingOut(false);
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
          backgroundColor: 'rgba(245, 247, 243, 0.88)',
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
            <Stack direction="row" alignItems="center" spacing={1.25}>
              <Box
                sx={{
                  display: 'grid',
                  placeItems: 'center',
                  width: 40,
                  height: 40,
                  borderRadius: 2.5,
                  bgcolor: 'primary.main',
                  color: 'white',
                }}
              >
                <LocalGroceryStoreOutlinedIcon />
              </Box>
              <Box>
                <Typography fontWeight={850} lineHeight={1.1}>
                  Mercado Remopt
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Fresquinho e pertinho
                </Typography>
              </Box>
            </Stack>
            <Button component={Link} href="/admin" color="primary">
              Administração
            </Button>
          </Container>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: { xs: 3, md: 5 } }}>
        <Stack spacing={{ xs: 3, md: 4 }}>
          <Paper
            elevation={0}
            sx={{
              overflow: 'hidden',
              position: 'relative',
              p: { xs: 3, sm: 5, md: 7 },
              borderRadius: { xs: 4, md: 6 },
              color: 'white',
              background:
                'linear-gradient(112deg, #174d34 0%, #236b4a 58%, #43865d 100%)',
              '&::after': {
                content: '""',
                position: 'absolute',
                width: 340,
                height: 340,
                right: { xs: -170, md: 90 },
                top: -190,
                borderRadius: '50%',
                border: '1px solid rgba(255,255,255,0.17)',
                boxShadow:
                  '0 0 0 38px rgba(255,255,255,0.035), 0 0 0 78px rgba(255,255,255,0.025)',
              },
            }}
          >
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              alignItems={{ md: 'center' }}
              justifyContent="space-between"
              spacing={3}
              sx={{ position: 'relative', zIndex: 1 }}
            >
              <Box sx={{ maxWidth: 650 }}>
                <Typography
                  variant="overline"
                  sx={{ color: '#cde4d1', letterSpacing: '0.14em', fontWeight: 700 }}
                >
                  O mercado do seu bairro, online
                </Typography>
                <Typography
                  variant="h1"
                  sx={{
                    mt: 1,
                    fontSize: { xs: '2.35rem', sm: '3.2rem', md: '4.15rem' },
                    lineHeight: 1.03,
                  }}
                >
                  O essencial do dia, sem complicação.
                </Typography>
                <Typography
                  sx={{
                    mt: 2,
                    maxWidth: 520,
                    color: 'rgba(255,255,255,0.78)',
                    fontSize: { xs: '1rem', md: '1.1rem' },
                  }}
                >
                  Encontre seus favoritos, monte o carrinho e finalize sua compra
                  em poucos passos.
                </Typography>
              </Box>
              <Stack
                direction="row"
                alignItems="center"
                spacing={1}
                sx={{
                  alignSelf: { xs: 'flex-start', md: 'center' },
                  px: 2,
                  py: 1.25,
                  borderRadius: 99,
                  bgcolor: 'rgba(255,255,255,0.12)',
                  border: '1px solid rgba(255,255,255,0.18)',
                }}
              >
                <ShieldOutlinedIcon sx={{ color: '#d8eddd' }} />
                <Typography variant="body2" fontWeight={600}>
                  Compra segura e estoque atualizado
                </Typography>
              </Stack>
            </Stack>
          </Paper>

          {(errorMessage || cart.storageError) && (
            <Alert severity="error" onClose={() => setErrorMessage('')}>
              {errorMessage || cart.storageError}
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
              gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 370px' },
              gap: { xs: 3, md: 4 },
              alignItems: 'start',
            }}
          >
            <Stack spacing={3}>
              <Box>
                <Typography variant="h3" sx={{ fontSize: { xs: '1.7rem', md: '2rem' } }}>
                  Produtos para você
                </Typography>
                <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                  Escolhas do dia a dia, com o estoque sempre à vista.
                </Typography>
              </Box>

              <Paper
                component="form"
                onSubmit={handleSearch}
                variant="outlined"
                sx={{
                  display: 'flex',
                  gap: 1,
                  p: 1,
                  borderColor: 'rgba(32, 77, 52, 0.12)',
                  borderRadius: 3,
                }}
              >
                <TextField
                  fullWidth
                  variant="standard"
                  placeholder="Buscar produto pelo nome"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  InputProps={{
                    disableUnderline: true,
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                  inputProps={{ 'aria-label': 'Buscar produto pelo nome' }}
                  sx={{ px: 1.5, py: 1 }}
                />
                <Button type="submit" variant="contained" endIcon={<ArrowForwardIcon />}>
                  Buscar
                </Button>
              </Paper>

              {isLoadingProducts ? (
                <Box sx={{ display: 'grid', placeItems: 'center', py: 9 }}>
                  <CircularProgress />
                </Box>
              ) : products.length > 0 ? (
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                      xs: '1fr',
                      sm: 'repeat(2, minmax(0, 1fr))',
                      xl: 'repeat(3, minmax(0, 1fr))',
                    },
                    gap: 2,
                  }}
                >
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      quantityInCart={
                        cart.items.find((item) => item.productId === product.id)
                          ?.quantity ?? 0
                      }
                      onAdd={addToCart}
                    />
                  ))}
                </Box>
              ) : (
                <Alert severity="info">
                  Nenhum produto encontrado. Tente buscar por outro nome.
                </Alert>
              )}
            </Stack>

            <CartPanel
              items={cart.items}
              isReady={cart.isReady}
              totalCents={cart.totalCents}
              isCheckingOut={isCheckingOut}
              onQuantityChange={updateCartQuantity}
              onRemove={cart.removeProduct}
              onCheckout={checkout}
            />
          </Box>

          <PurchaseHistory
            purchases={purchases}
            isLoading={isLoadingHistory}
          />
        </Stack>
      </Container>
    </>
  );
}
