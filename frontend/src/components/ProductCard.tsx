'use client';

import AddShoppingCartOutlinedIcon from '@mui/icons-material/AddShoppingCartOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import {
  Button,
  Card,
  CardContent,
  Chip,
  Stack,
  Typography,
} from '@mui/material';
import { Product } from '@/lib/api';
import { formatCurrency } from '@/lib/money';

type ProductCardProps = {
  product: Product;
  quantityInCart: number;
  onAdd: (product: Product) => void;
};

export function ProductCard({
  product,
  quantityInCart,
  onAdd,
}: ProductCardProps) {
  const isOutOfStock = product.stock === 0;

  return (
    <Card
      variant="outlined"
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderColor: 'rgba(32, 77, 52, 0.1)',
        transition: 'transform 180ms ease, box-shadow 180ms ease',
        '&:hover': {
          transform: 'translateY(-3px)',
          boxShadow: '0 16px 36px rgba(27, 62, 42, 0.09)',
        },
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{
          minHeight: 116,
          px: 2.5,
          py: 2,
          background:
            'linear-gradient(135deg, rgba(233, 243, 235, 0.95), rgba(250, 246, 235, 0.9))',
        }}
      >
        <Inventory2OutlinedIcon
          sx={{ fontSize: 44, color: 'primary.main', opacity: 0.82 }}
        />
        <Chip
          size="small"
          label={isOutOfStock ? 'Esgotado' : `${product.stock} disponíveis`}
          color={isOutOfStock ? 'default' : 'success'}
          sx={{ bgcolor: isOutOfStock ? 'white' : undefined }}
        />
      </Stack>

      <CardContent
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          p: 2.5,
          '&:last-child': { pb: 2.5 },
        }}
      >
        <Typography variant="h6" fontSize="1.05rem" fontWeight={750}>
          {product.name}
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mt: 0.75, minHeight: 40 }}
        >
          {product.description || 'Produto selecionado para o seu dia a dia.'}
        </Typography>

        <Stack
          direction="row"
          alignItems="baseline"
          justifyContent="space-between"
          sx={{ mt: 'auto', pt: 2 }}
        >
          <Typography variant="h5" color="primary.dark" fontWeight={800}>
            {formatCurrency(product.price)}
          </Typography>
          {quantityInCart > 0 && (
            <Typography variant="caption" color="text.secondary">
              {quantityInCart} no carrinho
            </Typography>
          )}
        </Stack>

        <Button
          fullWidth
          variant={isOutOfStock ? 'outlined' : 'contained'}
          startIcon={<AddShoppingCartOutlinedIcon />}
          disabled={isOutOfStock}
          onClick={() => onAdd(product)}
          sx={{ mt: 2 }}
        >
          {isOutOfStock ? 'Indisponível' : 'Adicionar'}
        </Button>
      </CardContent>
    </Card>
  );
}
