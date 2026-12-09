import unittest

from security.passwords import hash_password, verify_password


class PasswordHashTests(unittest.TestCase):
    def test_hash_verifies_only_the_original_password(self):
        password_hash = hash_password("senha-segura-123")

        self.assertTrue(verify_password("senha-segura-123", password_hash))
        self.assertFalse(verify_password("senha-incorreta", password_hash))

    def test_hashes_use_unique_salts(self):
        first_hash = hash_password("senha-segura-123")
        second_hash = hash_password("senha-segura-123")

        self.assertNotEqual(first_hash, second_hash)
        self.assertTrue(verify_password("senha-segura-123", first_hash))
        self.assertTrue(verify_password("senha-segura-123", second_hash))

    def test_malformed_hash_is_rejected(self):
        self.assertFalse(verify_password("senha-segura-123", "invalid"))


if __name__ == "__main__":
    unittest.main()
