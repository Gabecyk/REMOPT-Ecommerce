'use client';

import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import RemoveIcon from '@mui/icons-material/Remove';
import ShoppingBasketOutlinedIcon from '@mui/icons-material/ShoppingBasketOutlined';
import {
  Alert,
  Box,
  Button,
  Divider,
  IconButton,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { CartItem } from '@/hooks/usePersistentCart';
import { centsToPrice, formatCurrency, priceToCents } from '@/lib/money';

type CartPanelProps = {
  items: CartItem[];
  isReady: boolean;
  totalCents: number;
  isCheckingOut: boolean;
  onQuantityChange: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
  onCheckout: () => void;
};

export function CartPanel({
  items,
  isReady,
  totalCents,
  isCheckingOut,
  onQuantityChange,
  onRemove,
  onCheckout,
}: CartPanelProps) {
  return (
    <Paper
      component="aside"
      variant="outlined"
      sx={{
        p: { xs: 2.5, sm: 3 },
        borderColor: 'rgba(32, 77, 52, 0.12)',
        position: { lg: 'sticky' },
        top: 24,
      }}
    >
      <Stack spacing={2.5}>
        <Stack direction="row" spacing={1.25} alignItems="center">
          <ShoppingBasketOutlinedIcon color="primary" />
          <Typography variant="h5" fontSize="1.3rem">
            Seu carrinho
          </Typography>
          <Box sx={{ flex: 1 }} />
          <Typography variant="body2" color="text.secondary">
            {items.reduce((sum, item) => sum + item.quantity, 0)} itens
          </Typography>
        </Stack>

        {!isReady ? (
          <Typography color="text.secondary">Recuperando seu carrinho...</Typography>
        ) : items.length === 0 ? (
          <Box
            sx={{
              py: 4,
              px: 2,
              textAlign: 'center',
              borderRadius: 3,
              bgcolor: 'background.default',
            }}
          >
            <ShoppingBasketOutlinedIcon
              sx={{ fontSize: 36, color: 'text.secondary', mb: 1 }}
            />
            <Typography color="text.secondary">
              Seu carrinho está vazio.
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Adicione produtos para começar.
            </Typography>
          </Box>
        ) : (
          <Stack divider={<Divider flexItem />} spacing={2}>
            {items.map((item) => {
              const subtotalCents = priceToCents(item.price) * item.quantity;

              return (
                <Box key={item.productId} sx={{ pb: 1.5 }}>
                  <Stack
                    direction="row"
                    alignItems="flex-start"
                    justifyContent="space-between"
                    gap={1}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography fontWeight={700} lineHeight={1.3}>
                        {item.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatCurrency(item.price)} cada
                      </Typography>
                    </Box>
                    <IconButton
                      aria-label={`Remover ${item.name} do carrinho`}
                      size="small"
                      onClick={() => onRemove(item.productId)}
                    >
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </Stack>

                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    sx={{ mt: 1.25 }}
                  >
                    <Stack
                      direction="row"
                      alignItems="center"
                      spacing={0.5}
                      sx={{
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 2,
                      }}
                    >
                      <IconButton
                        aria-label={`Diminuir quantidade de ${item.name}`}
                        size="small"
                        onClick={() =>
                          onQuantityChange(item.productId, item.quantity - 1)
                        }
                      >
                        <RemoveIcon fontSize="small" />
                      </IconButton>
                      <Typography
                        aria-label={`Quantidade de ${item.name}`}
                        minWidth={20}
                        textAlign="center"
                        fontWeight={700}
                      >
                        {item.quantity}
                      </Typography>
                      <IconButton
                        aria-label={`Aumentar quantidade de ${item.name}`}
                        size="small"
                        disabled={item.quantity >= item.stock}
                        onClick={() =>
                          onQuantityChange(item.productId, item.quantity + 1)
                        }
                      >
                        <AddIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                    <Typography fontWeight={700}>
                      {formatCurrency(centsToPrice(subtotalCents))}
                    </Typography>
                  </Stack>
                </Box>
              );
            })}
          </Stack>
        )}

        <Divider />
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography fontWeight={700}>Total estimado</Typography>
          <Typography variant="h6" color="primary.dark" fontWeight={800}>
            {formatCurrency(centsToPrice(totalCents))}
          </Typography>
        </Stack>

        {items.some((item) => item.quantity > item.stock) && (
          <Alert severity="warning">
            A quantidade de um produto ultrapassa o estoque disponível.
          </Alert>
        )}

        <Button
          fullWidth
          size="large"
          variant="contained"
          disabled={
            !isReady ||
            items.length === 0 ||
            isCheckingOut ||
            items.some((item) => item.quantity > item.stock)
          }
          onClick={onCheckout}
        >
          {isCheckingOut ? 'Finalizando compra...' : 'Finalizar compra'}
        </Button>
        <Typography variant="caption" color="text.secondary" textAlign="center">
          Preços e estoque são confirmados pelo servidor no checkout.
        </Typography>
      </Stack>
    </Paper>
  );
}
