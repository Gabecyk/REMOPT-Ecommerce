'use client';

import EventOutlinedIcon from '@mui/icons-material/EventOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import {
  Box,
  Chip,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { Purchase } from '@/lib/api';
import { formatCurrency } from '@/lib/money';

type PurchaseHistoryProps = {
  purchases: Purchase[];
  isLoading: boolean;
};

export function PurchaseHistory({
  purchases,
  isLoading,
}: PurchaseHistoryProps) {
  return (
    <Paper
      component="section"
      variant="outlined"
      sx={{ p: { xs: 2.5, sm: 3 }, borderColor: 'rgba(32, 77, 52, 0.12)' }}
    >
      <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 2.5 }}>
        <ReceiptLongOutlinedIcon color="primary" />
        <Typography variant="h5" fontSize="1.3rem">
          Histórico de compras
        </Typography>
      </Stack>

      {isLoading ? (
        <Typography color="text.secondary">Carregando seu histórico...</Typography>
      ) : purchases.length === 0 ? (
        <Typography color="text.secondary">
          Suas compras finalizadas aparecerão aqui.
        </Typography>
      ) : (
        <Stack spacing={1.5}>
          {purchases.map((purchase) => (
            <Box
              key={purchase.id}
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                alignItems: { sm: 'center' },
                justifyContent: 'space-between',
                gap: 1.5,
                p: 2,
                borderRadius: 3,
                bgcolor: 'background.default',
              }}
            >
              <Box>
                <Stack direction="row" spacing={1} alignItems="center">
                  <EventOutlinedIcon
                    sx={{ fontSize: 17, color: 'text.secondary' }}
                  />
                  <Typography variant="body2" color="text.secondary">
                    {new Date(purchase.createdAt).toLocaleString('pt-BR')}
                  </Typography>
                </Stack>
                <Typography sx={{ mt: 0.75 }}>
                  {purchase.items
                    .map((item) => `${item.quantity} × ${item.productName}`)
                    .join(' · ')}
                </Typography>
              </Box>
              <Chip
                label={formatCurrency(purchase.total)}
                color="success"
                variant="outlined"
                sx={{ fontWeight: 700, alignSelf: { xs: 'flex-start', sm: 'center' } }}
              />
            </Box>
          ))}
        </Stack>
      )}
    </Paper>
  );
}
