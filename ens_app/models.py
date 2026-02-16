from django.db import models

class Friendship(models.Model):
    from_node = models.CharField(max_length=255)
    to_node = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('from_node', 'to_node')

    def __str__(self):
        return f"{self.from_node} -> {self.to_node}"
