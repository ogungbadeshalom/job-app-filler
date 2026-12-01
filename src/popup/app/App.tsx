import React, { FC, useEffect, useState } from 'react'
import './popup.css'
import {
  Box,
  Button,
  Container,
  Divider,
  IconButton,
  Snackbar,
  SnackbarCloseReason,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'

import { ThemeProvider } from '@emotion/react'
import { theme } from '@src/shared/utils/react'
import { ContentCopyIcon, GitHubIcon, OpenInNewIcon } from '@src/shared/utils/icons'
import { LogoTitleBar } from '@src/shared/components/LogoTitleBar'
import { DEFAULT_AI_SETTINGS, AiSettings } from '@src/shared/utils/ai'

const EMAIL_ADDRESS = 'badeshalom@gmail.com'

export const App: FC<{}> = () => {
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false)
  const [snackbarMessage, setSnackbarMessage] = useState<string>('')
  const [aiSettings, setAiSettings] = useState<AiSettings>(DEFAULT_AI_SETTINGS)
  const handleCloseSnackbar = (
    event: React.SyntheticEvent | Event,
    reason?: SnackbarCloseReason
  ) => {
    setSnackbarOpen(false)
  }
  const notify = (msg: string) => {
    setSnackbarMessage(msg)
    setSnackbarOpen(true)
  }

  useEffect(() => {
    chrome.storage.local.get('aiSettings').then((stored) => {
      if (stored.aiSettings) {
        setAiSettings({ ...DEFAULT_AI_SETTINGS, ...stored.aiSettings })
      }
    })
  }, [])

  const saveAiSettings = async () => {
    await chrome.storage.local.set({ aiSettings })
    notify('Saved ✓')
  }

  return (
    <ThemeProvider theme={theme}>
      <Box pb={'1em'}>
        <LogoTitleBar>Job App Filler</LogoTitleBar>
      </Box>
      <Box component={'main'}>
        <Container sx={{ my: 2 }}>
          <Typography variant="h6" sx={{ mb: 1 }}>
            The Best Autofill Since Sliced Bread.
          </Typography>
          <Stack direction={'row'} spacing={1}>
            <Button
              variant="outlined"
              onClick={() => {
                chrome.tabs.query(
                  { active: true, currentWindow: true },
                  (tabs) => {
                    chrome.tabs
                      .sendMessage(tabs[0].id, {
                        type: 'SHOW_WHATS_NEW',
                      })
                      .catch((err) => {
                        setSnackbarMessage('Only works on workday sites.')
                        setSnackbarOpen(true)
                      }),
                      () => {}
                  }
                )
              }}
            >
              what's new?
            </Button>
            <Button
              variant="outlined"
              href="https://youtu.be/JYMATq9siIY"
              target="_blank"
              endIcon={<OpenInNewIcon />}
            >
              Tutorial
            </Button>
          </Stack>
          <Divider sx={{ my: 2 }} />
          <Typography variant="h5" sx={{ mt: 2, mb: 1 }}>
            AI Autofill
          </Typography>
          <Typography mb={1} variant="body2">
            Paste your resume text, add an LLM API key, then press ✨ on any
            job application form to fill all fields from your resume.
            Everything is stored locally in your browser.
          </Typography>
          <TextField
            label="Resume text"
            multiline
            minRows={6}
            fullWidth
            size="small"
            value={aiSettings.resumeText}
            onChange={(e) =>
              setAiSettings({ ...aiSettings, resumeText: e.target.value })
            }
            placeholder="Paste the text of your resume here (name, email, experience, education, skills, links...)"
            sx={{ mb: 1 }}
          />
          <TextField
            label="API base URL"
            fullWidth
            size="small"
            value={aiSettings.apiBase}
            onChange={(e) =>
              setAiSettings({ ...aiSettings, apiBase: e.target.value })
            }
            placeholder="https://freeinference.org/v1/chat/completions"
            sx={{ mb: 1 }}
          />
          <TextField
            label="Model"
            fullWidth
            size="small"
            value={aiSettings.model}
            onChange={(e) =>
              setAiSettings({ ...aiSettings, model: e.target.value })
            }
            placeholder="deepseek-v4-flash"
            sx={{ mb: 1 }}
          />
          <TextField
            label="API key"
            fullWidth
            size="small"
            type="password"
            value={aiSettings.apiKey}
            onChange={(e) =>
              setAiSettings({ ...aiSettings, apiKey: e.target.value })
            }
            placeholder="sk-..."
            sx={{ mb: 1 }}
          />
          <Button variant="contained" onClick={saveAiSettings} fullWidth>
            Save AI settings
          </Button>
          <Divider sx={{ my: 2 }} />
          <Typography variant="h5" sx={{ mt: 2, mb: 1 }}>
            Features
          </Typography>
          <Typography mb={1}>Works. Well.</Typography>
          <Typography mb={1}>Completely free, No login required.</Typography>
          <Typography mb={1}>
            Your data is stored locally, on your browser and isn't sent{' '}
            <em>anywhere</em>.
          </Typography>
          <Divider sx={{ my: 2 }} />
          <Box my={1}>
            <Button
              target="_blank"
              href="https://github.com/ogungbadeshalom/job-app-filler"
              startIcon={<GitHubIcon />}
              variant="outlined"
            >
              Contribute
            </Button>
          </Box>
          <Box sx={{ mt: 2 }}>
            <Tooltip title={EMAIL_ADDRESS}>
              <Button
                href={'mailto:' + EMAIL_ADDRESS}
                size="small"
                variant="text"
                target="_blank"
              >
                Contact
              </Button>
            </Tooltip>
            <Tooltip title="Copy email address">
              <IconButton
                size={'small'}
                onClick={() => {
                  navigator.clipboard.writeText(EMAIL_ADDRESS)
                  setSnackbarMessage('Copied.')
                  setSnackbarOpen(true)
                }}
              >
                <ContentCopyIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Container>
        <Snackbar
          open={snackbarOpen}
          autoHideDuration={2000}
          onClose={handleCloseSnackbar}
          message={snackbarMessage}
        />
      </Box>
    </ThemeProvider>
  )
}